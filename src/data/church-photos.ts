import type { ImageMetadata } from "astro";

import churchExteriorEntrance from "../assets/church/church-exterior-entrance.jpg";
import churchExteriorPanorama from "../assets/church/church-exterior-panorama.jpg";
import churchExteriorSign from "../assets/church/church-exterior-sign.jpg";
import commissioning from "../assets/church/commissioning.jpg";
import communityGathering from "../assets/church/community-gathering.jpg";
import fellowshipHall from "../assets/church/fellowship-hall.jpg";
import fellowshipTable from "../assets/church/fellowship-table.jpg";
import churchFamilyOutdoors from "../assets/church/church-family-outdoors.jpg";
import leadershipGroup from "../assets/church/leadership-group.jpg";
import leadershipGroupWide from "../assets/church/leadership-group-wide.jpg";
import peopleAtAltar from "../assets/church/people-at-the-altar.jpg";
import peopleAtChristmas from "../assets/church/people-at-christmas.jpg";
import groundsMap from "../assets/church/grounds-map.webp";
import sanctuaryAltar from "../assets/church/sanctuary-altar.jpg";
import stainedGlassOpenArms from "../assets/church/stained-glass-open-arms.jpg";
import tableFellowship from "../assets/church/table-fellowship.jpg";

export interface ChurchPhoto {
  source: ImageMetadata;
  alt: string;
  label: string;
}

const photo = (source: ImageMetadata, label: string, alt: string): ChurchPhoto => ({
  source,
  label,
  alt,
});

export const churchPhotos = {
  hero: photo(
    churchExteriorSign,
    "Our building",
    "The brick First Baptist Church building and its sign beneath a clear blue Wyoming sky, with tall evergreens and the cross-topped tower behind.",
  ),
  entrance: photo(
    churchExteriorEntrance,
    "The front steps",
    "The front of First Baptist Church of Laramie, with yellow-edged steps leading up to the main doors beneath the church sign.",
  ),
  altar: photo(
    sanctuaryAltar,
    "The sanctuary",
    "The sanctuary altar: a wooden cross against a tall wall of gold mosaic tile, above a communion table carved with the words This do in remembrance of me.",
  ),
  openArms: photo(
    stainedGlassOpenArms,
    "Stained glass",
    "A stained-glass window of Jesus with his arms open in welcome, framed by painted columns beneath a red flower.",
  ),
  welcome: photo(
    communityGathering,
    "At the table",
    "People from First Baptist Church gathered around a decorated table for a shared meal and conversation.",
  ),
  history: photo(
    churchFamilyOutdoors,
    "Church family",
    "A group of First Baptist Church members standing together outside the church building in Laramie.",
  ),
  gallery: [
    photo(
      churchExteriorPanorama,
      "The church in Laramie",
      "A wide view of the First Baptist Church of Laramie building, its education wing and front steps under a sweeping blue sky.",
    ),
    photo(
      sanctuaryAltar,
      "The communion table",
      "The sanctuary communion table with candles, an open Bible and autumn flowers, carved with the words This do in remembrance of me.",
    ),
    photo(
      fellowshipHall,
      "Making room",
      "A full fellowship hall at First Baptist Church, with people sharing a meal around decorated tables.",
    ),
    photo(
      tableFellowship,
      "Conversation over a meal",
      "Friends gathered around a table in the church fellowship hall, with food and flowers between them.",
    ),
    photo(
      fellowshipTable,
      "Shared life",
      "People enjoying a meal together in the church fellowship hall, surrounded by quilts and handmade decorations.",
    ),
    photo(
      leadershipGroupWide,
      "A gathered community",
      "A group of church members standing together in the sanctuary beneath the cross and stained-glass windows.",
    ),
    photo(
      leadershipGroup,
      "Together in worship",
      "Church members gathered for a group portrait in front of the sanctuary cross.",
    ),
    photo(
      peopleAtAltar,
      "A worship moment",
      "Two people standing beside the Advent wreath near the church altar, with the sanctuary behind them.",
    ),
    photo(
      peopleAtChristmas,
      "Celebrating together",
      "Two people smiling beside the Advent wreath in the warm wood-paneled sanctuary.",
    ),
    photo(
      commissioning,
      "A church welcome",
      "Two people sharing a moment at the front of the sanctuary during a church gathering.",
    ),
  ],
} as const;

export const groundsMapImage = {
  source: groundsMap,
  alt: "Aerial map of the church grounds. N 15th St runs along the west side and E Canby St curves through the parking lot to the south. The education wing faces the parking lot, the fellowship hall sits in the middle, the sanctuary is at the north end, and an arrow marks the accessible entrance between the sanctuary and the fellowship hall.",
} as const;
