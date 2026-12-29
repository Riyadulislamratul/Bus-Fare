/**
 * Bus Fare BD — Local bus operators registry.
 *
 * One operator can operate multiple distinct routes (e.g., Bikash Paribahan,
 * Jabale Noor Paribahan). Routes stay uniquely identified in localBusRoutes.js
 * independently of operatorName.
 */

export const LOCAL_DATA_LAST_CHECKED = "2026-12-29";

export const localOperators = [
  {
    id: "gazipur-paribahan",
    name: "Gazipur Paribahan",
    nameBn: "গাজীপুর পরিবহন",
    aliases: ["গাজীপুর পরিবহন", "Gazipur Paribahan Local"],
  },
  {
    id: "vip",
    name: "VIP",
    nameBn: "ভিআইপি ২৭",
    aliases: ["VIP 27", "ভিআইপি ২৭", "ভিআইপি পরিবহন"],
  },
  {
    id: "basumati-transport",
    name: "Basumati Transport",
    nameBn: "বসুমতি পরিবহন",
    aliases: ["Bosomuti", "Boshumoti", "বসুমতি পরিবহন", "বসুমতি ট্রান্সপোর্ট"],
  },
  {
    id: "obhijat-transport",
    name: "Obhijat Transport",
    nameBn: "অভিজাত পরিবহন",
    aliases: ["Obhijat", "Abhijat", "Avijat", "অভিজাত পরিবহন"],
  },
  {
    id: "balaka",
    name: "Balaka Bus",
    nameBn: "বলাকা বাস",
    aliases: ["Balaka", "Balaka Paribahan", "বলাকা পরিবহন"],
  },
  {
    id: "green-dhaka",
    name: "Green Dhaka Bus",
    nameBn: "গ্রীন ঢাকা বাস",
    aliases: ["Green Dhaka", "গ্রীন ঢাকা"],
  },
  {
    id: "victor-classic",
    name: "Victor Classic Bus",
    nameBn: "ভিক্টর ক্লাসিক বাস",
    aliases: ["Victor Classic", "ভিক্টর ক্লাসিক"],
  },
  {
    id: "turag",
    name: "Turag Bus",
    nameBn: "গ্রেট তুরাগ বাস",
    aliases: ["Great Turag", "Turag Paribahan", "তুরাগ পরিবহন"],
  },
  {
    id: "supravat",
    name: "Supravat Bus",
    nameBn: "সুপ্রভাত বাস",
    aliases: ["Supravat", "Suprabhat", "সুপ্রভাত"],
  },
  {
    id: "al-makka",
    name: "Al Makka",
    nameBn: "আল মক্কা",
    aliases: ["Al Makka Bus", "আল মক্কা বাস"],
  },
  {
    id: "shikhor-paribahan",
    name: "Shikhor Paribahan",
    nameBn: "শিখর পরিবহন",
    aliases: ["Shikhor", "Shikor", "শিখর"],
  },
  {
    id: "achim-paribahan",
    name: "Achim Paribahan",
    nameBn: "আছিম পরিবহন",
    aliases: ["Achim", "আছিম"],
  },
  {
    id: "anabil-super",
    name: "Anabil Super",
    nameBn: "অনাবিল সুপার",
    aliases: ["Anabil", "অনাবিল"],
  },
  {
    id: "paristhan",
    name: "Paristhan",
    nameBn: "পরিস্থান",
    aliases: ["Paristhan Paribahan", "পরিস্থান পরিবহন"],
  },
  {
    id: "bihanga",
    name: "Bihanga",
    nameBn: "বিহঙ্গ",
    aliases: ["Bihanga Paribahan", "বিহঙ্গ পরিবহন"],
  },
  {
    id: "bikash-paribahan",
    name: "Bikash Paribahan",
    nameBn: "বিকাশ পরিবহন",
    aliases: ["Bikash", "বিকাশ"],
  },
  {
    id: "jabale-noor",
    name: "Jabale Noor Paribahan",
    nameBn: "জাবালে নুর পরিবহন",
    aliases: ["Jabale Noor", "জাবালে নুর"],
  },
  {
    id: "savar-paribahan",
    name: "Savar Paribahan",
    nameBn: "সাভার পরিবহন",
    aliases: ["সাভার"],
  },
  {
    id: "ajmi-bus",
    name: "Ajmi Bus",
    nameBn: "আজমী বাস",
    aliases: ["Ajmi", "আজমী"],
  },
  {
    id: "falgun-bus",
    name: "Falgun Bus",
    nameBn: "ফাল্গুন বাস",
    aliases: ["Falgun", "ফাল্গুন"],
  },
  {
    id: "winner-bus",
    name: "Winner Bus",
    nameBn: "উইনার বাস",
    aliases: ["Winner", "উইনার"],
  },
  {
    id: "agradut-bus",
    name: "Agradut Bus",
    nameBn: "অগ্রদূত বাস",
    aliases: ["Agradut", "অগ্রদূত"],
  },
  {
    id: "labbayek",
    name: "Labbayek",
    nameBn: "লাব্বাইক",
    aliases: ["Labbayek Paribahan", "লাব্বাইক পরিবহন"],
  },
  {
    id: "brtc",
    name: "Bangladesh Road Transport Corporation (BRTC)",
    nameBn: "বাংলাদেশ সড়ক পরিবহন কর্পোরেশন (বিআরটিসি)",
    aliases: ["BRTC", "বিআরটিসি"],
  },
];

export function getLocalOperatorById(operatorId) {
  return localOperators.find((op) => op.id === operatorId) ?? null;
}
