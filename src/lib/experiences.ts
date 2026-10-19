export interface Experience {
  id: "frame" | "root" | "pulse" | "drift";
  name: string;
  archetype: string;
  tagline: string;
  description: string;
  waypoints: string[];
}

/**
 * The four permanent experience categories. Names, routes and archetypes
 * are locked (see product architecture notes) — this file is the single
 * place the public site's copy lives. No km/day figures by design: the
 * distance is real but doesn't belong in the pitch, and keeping every
 * card free of it keeps the four consistent with each other.
 */
export const EXPERIENCES: Experience[] = [
  {
    id: "frame",
    name: "The Frame",
    archetype: "For the eye that composes before it captures",
    tagline: "Northern light, wide horizons, and the patience to wait for the shot.",
    description:
      "Samburu's dry-country light does something no other region in Kenya does. It is why photographers and quiet observers keep coming back here. The Frame moves north to Nanyuki and into Samburu proper, then eases back through Naivasha's lakeside calm before Nairobi. Fewer stops than the others, deliberately, so each one gets the time it deserves.",
    waypoints: ["Nairobi", "Nanyuki", "Samburu", "Naivasha"],
  },
  {
    id: "root",
    name: "The Root",
    archetype: "For the mind that wants to understand, not just witness",
    tagline: "Conservation, history, and the Mara's classic wild heart.",
    description:
      "The Root is built for people who leave wanting to actually know the place, not just have seen it. Ol Pejeta's conservation work, Naivasha's rift-valley geology, and two full nights in the Maasai Mara give a driver-guide who thinks like a lecturer plenty to work with.",
    waypoints: ["Nairobi", "Ol Pejeta", "Naivasha", "Maasai Mara"],
  },
  {
    id: "pulse",
    name: "The Pulse",
    archetype: "For the traveler chasing the moment everyone will ask about",
    tagline: "Amboseli's Kilimanjaro backdrop, then the Mara at full intensity.",
    description:
      "This is the postable, story-worthy version, engineered for peak moments rather than pacing. Amboseli's elephant herds against Kilimanjaro, a rest at Naivasha, then two nights deep in Maasai Mara game drives. Every day here is built around the shot or the scene you'll actually tell people about afterward.",
    waypoints: ["Nairobi", "Amboseli", "Naivasha", "Maasai Mara"],
  },
  {
    id: "drift",
    name: "The Drift",
    archetype: "For total disconnection, signal off and senses on",
    tagline: "A road-only run from savanna to the Indian Ocean coastline.",
    description:
      "The Drift is the only one of the four that ends at the ocean. It runs Tsavo West's wilderness into two all-inclusive nights on the Diani coastline, then back inland through Tsavo East and Amboseli before Nairobi. No flights within the trip and no repeated stops. Just the country changing under the wheels the whole way there and back.",
    waypoints: ["Nairobi", "Tsavo West", "Diani Coast", "Tsavo East", "Amboseli"],
  },
];

export function findExperience(id: string): Experience | undefined {
  return EXPERIENCES.find((e) => e.id === id);
}
