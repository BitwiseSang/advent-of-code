import locationInstructionsArray from "./file.ts";

type Coordinate = [number, number];

type LocationDescription =
  | {
      type: "between";
      location: string;
      locations: [string, string];
    }
  | {
      type: "exact";
      coordinate: Coordinate;
    }
  | {
      type: "delta";
      delta: Coordinate;
      deltaLocation: string;
    };

const betweenLocations = new Set<LocationDescription>();

const map = new Map<string, LocationDescription>();

/*
 * PART ONE:
 *
 * Today's challenge involves finding the location of a SHOVEL by using location
 * instructions
 *
 * They can be of three types:
 *      1. The location can be describe using coordinates, e.g A is at x,y
 *      2. It can be between two other locations, e.g. A is between F and C
 *      3. It can be a certain distance (x, y) from another location, e.g. G is +0,-0 from H.
 *
 * Attempt 1:
 *
 *  The first solution that came to mind is to start with the shovel
 *  description. I assume that the shovel will always be between two other
 *  locations.
 *  Then, we recursively find the locations of the other two nodes.
 *  Afterwards, we compute the location of the shovel.
 *
 *
 */

export function partOne(locationInstructionsArray: string[]): Coordinate {
  locationInstructionsArray.forEach((locationInstruction: string) => {
    let location = locationInstruction.trim().split(" ")[0]!;

    switch (true) {
      // Location is known
      case locationInstruction.match(/^\w+ is at.*$/g) !== null:
        let coordinate: Coordinate = locationInstruction
          .match(/^\w+ is at (\d+,\d+)$/)![1]!
          .split(",")
          .map(Number) as Coordinate;
        map.set(location, {
          type: "exact",
          coordinate,
        });
        break;
      // Location is a certain distance from another Location
      case locationInstruction.match(/^\w+ is .+ from \w+$/g) !== null:
        let delta: Coordinate = locationInstruction
          .match(/^\w+ is (.*) from \w+$/)![1]!
          .split(",")
          .map(Number) as [number, number];
        let deltaLocation: string = locationInstruction
          .match(/^\w+ is .* from (\w+)$/)![1]!
          .trim();

        map.set(location, {
          type: "delta",
          delta,
          deltaLocation,
        });
        break;
      // Location is between two locations
      case locationInstruction.match(/^\w+ is between.*$/g) !== null:
        let locations: [string, string] = locationInstruction
          .match(/^\w+ is between (\w+ and \w+)$/)![1]!
          .split("and")
          .map((str: string) => str.trim()) as [string, string];

        map.set(location, {
          type: "between",
          locations,
          location,
        });

        betweenLocations.add(map.get(location)!);
        break;
    }
  });

  return getLocationCoordinate("SHOVEL");
}

function getLocationCoordinate(location: string): Coordinate {
  const locationInfo = map.get(location)!;

  switch (locationInfo.type) {
    case "between":
      const startLocation = locationInfo.locations[0]!;
      const [startX, startY]: Coordinate = getLocationCoordinate(startLocation);

      const endLocation = locationInfo.locations[1]!;
      const [endX, endY]: Coordinate = getLocationCoordinate(endLocation);

      const shovelX = (endX + startX) / 2;
      const shovelY = (endY + startY) / 2;

      return [shovelX, shovelY];
    case "delta":
      const [x, y] = getLocationCoordinate(locationInfo.deltaLocation);
      const [dx, dy] = locationInfo.delta;

      return [x + dx, y + dy];
    case "exact":
      return locationInfo.coordinate;
  }
}

console.log(`Part One: ${partOne(locationInstructionsArray)}`);

/*
 * PART TWO:
 *
 * The goal for this part is to find the coordinate of the location marked "X".
 *  - After looking at the input data, I found out that X is only mentioned once as:
 *      `WGD is between X and TDWW`
 * I could cheat and just find the location of X using TDWW and WGD but `TDWW` also has the same problem where it's defined as:
 *      `WGD is between TDWW and RHD`
 *
 * The general pattern is that some locations can only be infered from the
 * description of other locations.
 *
 * What I'm thinking, therefore, is to go through our map, find all location of
 * type 'between', find locations that haven't been defined using `map.get()`,
 * and the compute them from the other two locations.
 *
 * Let's say we start from the location WGD:
 *  `WGD is between X and TDWW`
 *      - X is undefined.
 *      - WGD is between TDWW and RHD
 *      - RHD is between HR and CGCBFH
 *      ... etc.
 *  From this we can see that at each point, a node can be written in terms of
 *  other nodes if you rearrange it a bit.
 *  For example:
 *      If WGD is between X and TDWW, then:
 *          X = TDWW - (WGD * 2)
 *      In terms of the dsa we have:
 *          If a.positions = [b, c], assuming that a is a between position, then:
 *              b = c - (2a)
 *              c = (2a) - b
 *      The problem, however, is that in this equation, we might also not know
 *      what the other terms are.
 *
 * Attempt 1:
 *
 *  What came to mind, after a bit of pondering, is creating a bunch of linear
 *  equations using these locations.
 *  Then using high school algebra techniques to solve the missing terms one by
 *  one until we end up with what we need.
 *
 *  We'll also need to keep track of the terms in a set so that we can then look
 *  at which of those terms have known values.
 *
 *  So what I'll do is go through all the locations that have to be inferred,
 *  create equations for each location, and then later, find out which of those
 *  terms is known.
 *
 *  Then I'll find all equations that need that term, solve those equations, and
repeat.
 *
 */

const equations = new Map<string, Set<string>>();
const terms = new Set<string>();
const knownTerms = new Set<string>();

function partTwo(): Coordinate {
  betweenLocations.forEach((betweenLocation: LocationDescription) => {
    if (betweenLocation.type === "between") {
      const locations: string[] = betweenLocation.locations;

      locations.forEach((location: string) => {
        /*
         * If a.positions = [b, c], assuming that a is a between position, then:
         * a = (b + c) / 2
         * b = c - (2a)
         * c = (2a) - b
         */
        if (!map.get(location)) {
          // Terms
          const a: string = betweenLocation.location;
          const b: string = locations[0]!;
          const c: string = locations[1]!;

          // Keep track of terms

          const aEquation: string = `(${b} + ${c}) / 2`;
          const bEquation: string = `${c} - 2${a} `;
          const cEquation: string = `2${a} - ${b}`;

          // console.log(`${a} = ${aEquation}`);
          // console.log(`${b} = ${bEquation}`);
          // console.log(`${c} = ${cEquation}`);

          const equationsPairs: [string, string][] = [
            [a, aEquation],
            [b, bEquation],
            [c, cEquation],
          ];

          equationsPairs.forEach((equationPair) => {
            const [key, equation] = equationPair;

            // Keep track of terms
            terms.add(key);

            if (equations.get(key)) {
              const equationsSet = equations.get(key);
              equationsSet?.add(equation);
            } else {
              const equationSet = new Set<string>();
              equationSet.add(equation);

              equations.set(key, equationSet);
            }
          });
        }
      });
    }
  });

  return [0, 0];
}

partTwo();

// console.log("::TERMS::");

// for (let [term] of terms.values()) {
//   console.log(term);
// }

// console.log("::END OF TERMS::");

// for (let [key, equation] of equations.entries()) {
//   console.log(`KEY: ${key}`);
//   equation.forEach((eqn) => console.log(eqn));
// }

console.log(`Of ${terms.size} terms`);

terms.forEach((term) => {
  if (map.get(term)) {
    console.log(`${term} is on the map`);
    console.log(`It has these equations:`);
    equations.get(term)!.forEach((equation: string) => {
      console.log(equation);
    });
    knownTerms.add(term);
  }
});

console.log(`For a total of ${knownTerms.size} terms`);
