// Farm visit settings — edit to match the farm's real schedule.
export const visitConfig = {
  tours: [
    {
      key: "family",
      name: "Family day out",
      duration: "About 1½ hours",
      group: "1–10 people",
      maxGroup: 10,
      blurb: "Feed the chickens, meet the goats, collect eggs and pick fresh produce to take home.",
    },
    {
      key: "school",
      name: "School excursion",
      duration: "About 2 hours",
      group: "10–60 pupils",
      maxGroup: 60,
      blurb: "A guided learning tour of how food is raised — from hatchery and fish ponds to the crop fields.",
    },
    {
      key: "buyer",
      name: "Buyer & partner visit",
      duration: "About 1 hour",
      group: "1–6 people",
      maxGroup: 6,
      blurb: "For restaurants, retailers and bulk buyers: see our standards up close and talk supply.",
    },
  ],
  slots: ["9:00 AM", "11:00 AM", "2:00 PM"],
  closedDays: [0], // 0 = Sunday … 6 = Saturday
  bookAheadDays: 1, // earliest booking is tomorrow
  maxAheadDays: 60,
};
