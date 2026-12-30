import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

import "dotenv/config";

import { generateSigningKey } from "@/lib/events/generate-signing-key";

const EVENT_DESCRIPTION = `
Welcome to the **Sample CTF**, a small event for trying out OpenCTFP.

## Rules

- Work on your own
- Only attack the challenge sites
- Ask an organiser if you get stuck

## Flags

Flags look something like this:

~~~
FLAG{example_flag}
~~~

New to CTFs? Read the [OpenCTFP docs](https://docs.openctfp.uk) first.
`.trim();

const WARM_UP_DESCRIPTION = `
Every web page has **more to it** than what you see on screen.

Somebody left a note in this one. Can you find it?
`.trim();

const COOKIE_JAR_DESCRIPTION = `
The bakery only lets *staff* into the back room.

1. Log in as a customer
2. Work out how the site knows who you are
3. Get into the back room

Your cookie starts out like this:

~~~
role=customer
~~~
`.trim();

const SECRET_RECIPE_DESCRIPTION = `
We found this note in the kitchen:

~~~
VGhlIHNlY3JldCBpbmdyZWRpZW50IGlzIGNpbm5hbW9u
~~~

> "Nobody will ever work it out." - The head chef

What does it say?
`.trim();

const START_TIME = Date.now() + 1000 * 60 * 60 * 24;
const END_TIME = Date.now() + 1000 * 60 * 60 * 26;

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  omit: {
    event: {
      signingKey: true,
    },
  },
});

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("You can only seed events in development.");
  }

  const owner = await prisma.user.findFirst({
    where: {
      role: "owner",
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  if (!owner) {
    throw new Error("Run the setup wizard first before seeding events.");
  }

  const seededEvent = await prisma.event.findUnique({
    where: {
      joinCode: "SEED-DEMO",
    },
  });

  if (seededEvent) {
    console.log("This database has already been seeded.");
    return;
  }

  await prisma.event.create({
    data: {
      name: "Sample CTF",
      description: EVENT_DESCRIPTION,
      organiserId: owner.id,
      createdById: owner.id,
      joinCode: "SEED-DEMO",
      joinMode: "PUBLIC",
      startsAt: new Date(START_TIME),
      endsAt: new Date(END_TIME),
      state: "SCHEDULED",
      hintMode: "COST",
      signingKey: generateSigningKey(),
      challenges: {
        create: [
          {
            title: "Warm-up",
            description: WARM_UP_DESCRIPTION,
            category: "Web",
            points: 50,
            order: 0,
            hints: {
              create: [
                {
                  order: 0,
                  text: "Try viewing the page source.",
                },
              ],
            },
          },
          {
            title: "Cookie Jar",
            description: COOKIE_JAR_DESCRIPTION,
            category: "Web",
            points: 100,
            order: 1,
            hints: {
              create: [
                {
                  order: 0,
                  text: "Look at your cookies in the dev tools.",
                  cost: 10,
                },
                {
                  order: 1,
                  text: "What happens if you change one?",
                  cost: 20,
                },
              ],
            },
          },
          {
            title: "Secret Recipe",
            description: SECRET_RECIPE_DESCRIPTION,
            category: "Crypto",
            points: 150,
            order: 2,
            hints: {
              create: [
                {
                  order: 0,
                  text: "It's encoded, not encrypted.",
                  cost: 15,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("Created Sample CTF (join code SEED-DEMO)");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
