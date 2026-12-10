/**
 * Occasion pages (/occasions/<slug>): one page per thing people search for,
 * in their words, with the templates for it. The copy lives here; names and
 * prices of the templates come from the catalog when the page renders, so a
 * price change never needs an edit here.
 *
 * Only features the app has today: replies inside the card with a headcount,
 * Google Maps and calendar links, the reply list as a file, QR codes, the
 * ahlu and shinbyu programme with a meal headcount, a photo per timeline
 * stop, guests opening a link with no app, account or VPN, prices in kyat
 * paid by KBZPay or WavePay. Never "stays online forever", printing or delivery.
 */

export const OCCASION_SLUGS = ["wedding", "ahlu", "birthday", "party", "love", "thank-you"] as const;
export type OccasionSlug = (typeof OCCASION_SLUGS)[number];

export function isOccasion(value: string): value is OccasionSlug {
  return (OCCASION_SLUGS as readonly string[]).includes(value);
}

/** The occasions whose page lists a template, in page order (a template can be on two). */
export function occasionsForTemplate(slug: string): OccasionSlug[] {
  return OCCASION_SLUGS.filter((o) => OCCASIONS[o].templates.includes(slug));
}

type Point = { title: string; text: string };

export type OccasionCopy = {
  /** Browser tab and search result title (the site name is added after it). */
  title: string;
  /** Search result snippet, about 150 characters. */
  description: string;
  /** Short name for links and breadcrumbs. */
  name: string;
  h1: string;
  intro: string;
  points: [Point, Point, Point];
  templatesTitle: string;
};

type Occasion = {
  /** Template slugs, in the order shown. Inactive or unknown ones are skipped. */
  templates: string[];
  en: OccasionCopy;
  my: OccasionCopy;
};

export const OCCASIONS: Record<OccasionSlug, Occasion> = {
  wedding: {
    templates: ["wedding-invitation", "engagement-party"],
    en: {
      title: "Online wedding invitation with RSVP",
      description:
        "Send your wedding invitation as one link on Viber or Messenger. Guests reply inside the card and you see who is coming, and how many, straight away.",
      name: "Wedding invitations",
      h1: "A wedding invitation your guests can answer",
      intro:
        "Put your names, the date, the hall and your photos into an elegant invitation, then send one link. Guests open it on their phones with no app, account or VPN, and tell you right there whether they are coming.",
      points: [
        {
          title: "Know your numbers",
          text: "Each guest answers coming or not and how many. You see the total as replies arrive, and can download the list as a file for the caterer.",
        },
        {
          title: "Directions built in",
          text: "The hall opens in Google Maps and the date goes into the guest's phone calendar with one tap.",
        },
        {
          title: "For the elders too",
          text: "Print the card's QR code on your paper invitations, and relatives who prefer paper still reach the same invitation.",
        },
      ],
      templatesTitle: "Wedding and engagement invitations",
    },
    my: {
      title: "အကြောင်းပြန်လို့ရတဲ့ အွန်လိုင်း မင်္ဂလာဖိတ်စာ",
      description:
        "မင်္ဂလာဖိတ်စာကို Viber၊ Messenger မှာ လင့်ခ်တစ်ခုတည်းနဲ့ ပို့ပါ။ ဧည့်သည်တွေ ဖိတ်စာထဲမှာတင် အကြောင်းပြန်ပြီး ဘယ်သူလာမလဲ၊ ဘယ်နှယောက်လဲ ချက်ချင်းသိရပါတယ်။",
      name: "မင်္ဂလာဖိတ်စာ",
      h1: "ဧည့်သည်တွေ အကြောင်းပြန်လို့ရတဲ့ မင်္ဂလာဖိတ်စာ",
      intro:
        "နာမည်၊ ရက်စွဲ၊ ခန်းမနဲ့ ဓာတ်ပုံတွေကို ခန့်ညားတဲ့ ဖိတ်စာထဲ ထည့်ပြီး လင့်ခ်တစ်ခုပဲ ပို့လိုက်ပါ။ ဧည့်သည်တွေက app၊ အကောင့်၊ VPN မလိုဘဲ ဖုန်းထဲမှာတင် ဖွင့်ကြည့်ပြီး လာမလား မလာဘူးလား အဲဒီမှာတင် ပြောလို့ရပါတယ်။",
      points: [
        {
          title: "ဘယ်နှယောက်လာမလဲ သိရတယ်",
          text: "ဧည့်သည်တိုင်း လာမလား၊ ဘယ်နှယောက်လဲ ဖြေပေးကြတယ်။ အကြောင်းပြန်လာတာနဲ့ စုစုပေါင်းကို ချက်ချင်းမြင်ရပြီး ကျွေးမွေးဖို့ စာရင်းကို ဖိုင်နဲ့ ဒေါင်းလုဒ်ဆွဲလို့ရတယ်။",
        },
        {
          title: "လမ်းညွှန်ပါပြီးသား",
          text: "ခန်းမကို Google Maps မှာ တန်းဖွင့်ကြည့်လို့ရပြီး ရက်စွဲကို ဧည့်သည့်ဖုန်းထဲက ပြက္ခဒိန်ထဲ တစ်ချက်နှိပ်ရုံနဲ့ ထည့်လို့ရတယ်။",
        },
        {
          title: "လူကြီးတွေအတွက်လည်း",
          text: "ဖိတ်စာရဲ့ QR ကုဒ်ကို စာရွက်ဖိတ်စာပေါ်မှာ ရိုက်ထည့်လိုက်ရင် စာရွက်ပဲကြိုက်တဲ့ ဆွေမျိုးတွေလည်း ဖိတ်စာတစ်ခုတည်းကို ရောက်လာနိုင်တယ်။",
        },
      ],
      templatesTitle: "မင်္ဂလာနဲ့ စေ့စပ်ပွဲ ဖိတ်စာများ",
    },
  },

  ahlu: {
    templates: ["ahlu", "shinbyu"],
    en: {
      title: "Ahlu and shinbyu invitation online",
      description:
        "Invite guests to your ahlu or shinbyu with the programme, the donors' names and a reply, and know ahead how many are coming to eat.",
      name: "Ahlu invitations",
      h1: "An ahlu invitation with the programme and the guest count",
      intro:
        "Respectful invitations for a donation ceremony or a novitiation. Add the programme with its times and the donors' names, send one link to relatives and neighbours, and see how many guests are coming to eat.",
      points: [
        {
          title: "The programme, in order",
          text: "List each part of the day with its time, from the offering of the meal to receiving guests.",
        },
        {
          title: "A meal headcount",
          text: "Guests reply inside the invitation, so you know ahead how much food to prepare.",
        },
        {
          title: "Easy for every guest",
          text: "The place opens in Google Maps, and older guests can scan the QR code from a printed card.",
        },
      ],
      templatesTitle: "Ahlu and shinbyu invitations",
    },
    my: {
      title: "အွန်လိုင်း အလှူဖိတ်စာ၊ ရှင်ပြုအလှူ ဖိတ်စာ",
      description:
        "အလှူ၊ ရှင်ပြုပွဲအတွက် အစီအစဉ်၊ အလှူရှင်အမည်နဲ့ ဧည့်သည့် အကြောင်းပြန်ချက်ပါတဲ့ ဖိတ်စာ။ ဆွမ်းစားဖို့ ဘယ်နှယောက်လာမလဲ ကြိုသိရပါတယ်။",
      name: "အလှူဖိတ်စာ",
      h1: "အစီအစဉ်နဲ့ ဧည့်သည်စာရင်းပါတဲ့ အလှူဖိတ်စာ",
      intro:
        "အလှူပွဲ၊ ရှင်ပြုပွဲအတွက် ယဉ်ကျေးလေးစားဖွယ် ဖိတ်စာများ။ အချိန်နဲ့တကွ အစီအစဉ်နဲ့ အလှူရှင်တွေရဲ့ အမည်ကို ထည့်ပြီး ဆွေမျိုး၊ အိမ်နီးချင်းတွေဆီ လင့်ခ်တစ်ခုတည်း ပို့လိုက်ပါ။ စားသောက်ဖို့ ဘယ်နှယောက်လာမလဲ မြင်ရပါတယ်။",
      points: [
        {
          title: "အစီအစဉ် အစဉ်လိုက်",
          text: "ဆွမ်းဆက်ကပ်တာကနေ ဧည့်သည်တော်များ ဧည့်ခံကျွေးမွေးတာအထိ နေ့တစ်နေ့လုံးရဲ့ အစီအစဉ်ကို အချိန်နဲ့တကွ ထည့်လို့ရတယ်။",
        },
        {
          title: "စားမယ့်လူဦးရေ ကြိုသိရ",
          text: "ဧည့်သည်တွေ ဖိတ်စာထဲမှာတင် အကြောင်းပြန်ကြလို့ ဟင်းလျာ ဘယ်လောက်ပြင်ရမလဲ ကြိုသိရတယ်။",
        },
        {
          title: "ဧည့်သည်တိုင်းအတွက် လွယ်ကူ",
          text: "အလှူမဏ္ဍပ်ကို Google Maps မှာ ဖွင့်ကြည့်လို့ရပြီး သက်ကြီးရွယ်အိုတွေက စာရွက်ဖိတ်စာပေါ်က QR ကုဒ်ကို ဖတ်ပြီး ရောက်လာနိုင်တယ်။",
        },
      ],
      templatesTitle: "အလှူနဲ့ ရှင်ပြုအလှူ ဖိတ်စာများ",
    },
  },

  birthday: {
    templates: ["birthday-postcard", "birthday-surprise", "night-garden"],
    en: {
      title: "Free online birthday card with photos",
      description:
        "Make a birthday card with your own words and photos in minutes, free, and send it as one link. They open it on their phone, no app needed.",
      name: "Birthday cards",
      h1: "A birthday card in your own words",
      intro:
        "Start from a free birthday postcard or an animated surprise, add your message and your photos together, and send one private link on Viber, Messenger or Telegram.",
      points: [
        {
          title: "Free to start",
          text: "The birthday postcard is free. You can try it before you even make an account.",
        },
        {
          title: "Your photos and words",
          text: "Add the pictures you share and write the wish only you would write.",
        },
        {
          title: "Opens anywhere",
          text: "One link opens on any phone, with no app or account for the person celebrating.",
        },
      ],
      templatesTitle: "Birthday cards",
    },
    my: {
      title: "ဓာတ်ပုံထည့်လို့ရတဲ့ အခမဲ့ အွန်လိုင်း မွေးနေ့ကတ်",
      description:
        "ကိုယ့်စကားလုံး၊ ကိုယ့်ဓာတ်ပုံတွေနဲ့ မွေးနေ့ကတ်ကို မိနစ်ပိုင်းအတွင်း အခမဲ့ ဖန်တီးပြီး လင့်ခ်တစ်ခုနဲ့ ပို့ပါ။ app မလိုဘဲ ဖုန်းထဲမှာ ဖွင့်ကြည့်လို့ရပါတယ်။",
      name: "မွေးနေ့ကတ်",
      h1: "ကိုယ့်စကားလုံးနဲ့ မွေးနေ့ကတ်",
      intro:
        "အခမဲ့ မွေးနေ့ ပို့စကတ် ဒါမှမဟုတ် လှုပ်ရှားသက်ဝင်တဲ့ အံ့အားသင့်စရာကနေ စပြီး ကိုယ့်ဆုတောင်းစကားနဲ့ အတူရိုက်ထားတဲ့ ဓာတ်ပုံတွေ ထည့်ပါ။ ပြီးရင် လင့်ခ်တစ်ခုကို Viber၊ Messenger ဒါမှမဟုတ် Telegram မှာ ပို့လိုက်ရုံပါပဲ။",
      points: [
        {
          title: "အခမဲ့ စလို့ရ",
          text: "မွေးနေ့ ပို့စကတ်က အခမဲ့ပါ။ အကောင့်မဖွင့်ခင်ကတည်းက စမ်းလုပ်ကြည့်လို့ရတယ်။",
        },
        {
          title: "ကိုယ့်ဓာတ်ပုံ၊ ကိုယ့်စကား",
          text: "အတူရှိခဲ့တဲ့ ဓာတ်ပုံတွေထည့်ပြီး ကိုယ်တိုင်သာ ရေးနိုင်မယ့် ဆုတောင်းစကားကို ရေးပါ။",
        },
        {
          title: "ဘယ်ဖုန်းမှာမဆို ပွင့်",
          text: "မွေးနေ့ရှင်က app၊ အကောင့် မလိုဘဲ ဘယ်ဖုန်းမှာမဆို လင့်ခ်တစ်ခုနဲ့ ဖွင့်ကြည့်လို့ရတယ်။",
        },
      ],
      templatesTitle: "မွေးနေ့ကတ်များ",
    },
  },

  party: {
    templates: [
      "party-invitation",
      "graduation-party",
      "housewarming",
      "baby-shower",
      "farewell-party",
    ],
    en: {
      title: "Free online party invitation with RSVP",
      description:
        "Free invitations for parties, graduations, housewarmings, baby showers and farewells. Guests reply in the card; you see who is coming.",
      name: "Party invitations",
      h1: "Party invitations, free, with replies built in",
      intro:
        "Pick an invitation for a party, a graduation, a new home, a baby on the way or a farewell. Add the time and the place, send one link to the group, and watch the replies come in.",
      points: [
        {
          title: "Free",
          text: "Every party invitation here is free, and you can try one before making an account.",
        },
        {
          title: "Replies in one place",
          text: "Guests say whether they are coming and how many. Ask your own question too, like what they would like to eat.",
        },
        {
          title: "Map and calendar",
          text: "The place opens in Google Maps and the date goes into their calendar with a tap.",
        },
      ],
      templatesTitle: "Party invitations",
    },
    my: {
      title: "အကြောင်းပြန်လို့ရတဲ့ အခမဲ့ အွန်လိုင်း ပွဲဖိတ်စာ",
      description:
        "ပါတီ၊ ဘွဲ့ရပွဲ၊ အိမ်တက်ပွဲ၊ ကလေးကြိုဆိုပွဲ၊ နှုတ်ဆက်ပွဲတွေအတွက် အခမဲ့ ဖိတ်စာများ။ ဧည့်သည်တွေ ဖိတ်စာထဲမှာ အကြောင်းပြန်ပြီး ဘယ်သူလာမလဲ သိရပါတယ်။",
      name: "ပွဲဖိတ်စာ",
      h1: "အကြောင်းပြန်လို့ရတဲ့ အခမဲ့ ပွဲဖိတ်စာ",
      intro:
        "ပါတီ၊ ဘွဲ့ရပွဲ၊ အိမ်တက်ပွဲ၊ ကလေးကြိုဆိုပွဲ ဒါမှမဟုတ် နှုတ်ဆက်ပွဲအတွက် ဖိတ်စာတစ်ခု ရွေးပါ။ အချိန်နဲ့ နေရာထည့်ပြီး group ထဲကို လင့်ခ်တစ်ခုပို့လိုက်ရင် အကြောင်းပြန်ချက်တွေ ဝင်လာတာ မြင်ရပါမယ်။",
      points: [
        {
          title: "အခမဲ့",
          text: "ဒီမှာရှိတဲ့ ပွဲဖိတ်စာတွေ အားလုံး အခမဲ့ဖြစ်ပြီး အကောင့်မဖွင့်ခင် စမ်းကြည့်လို့ရတယ်။",
        },
        {
          title: "အကြောင်းပြန်ချက်တွေ တစ်နေရာတည်း",
          text: "ဧည့်သည်တွေ လာမလား၊ ဘယ်နှယောက်လဲ ပြောပေးကြတယ်။ ဘာစားချင်လဲ ဆိုတာမျိုး ကိုယ့်မေးခွန်းကိုယ် ထည့်လို့လည်းရတယ်။",
        },
        {
          title: "မြေပုံနဲ့ ပြက္ခဒိန်",
          text: "နေရာကို Google Maps မှာ ဖွင့်ကြည့်လို့ရပြီး ရက်စွဲကို ပြက္ခဒိန်ထဲ တစ်ချက်နှိပ်ရုံနဲ့ ထည့်လို့ရတယ်။",
        },
      ],
      templatesTitle: "ပွဲဖိတ်စာများ",
    },
  },

  love: {
    templates: [
      "valentine",
      "anniversary",
      "memory-timeline",
      "places-weve-been",
      "night-garden",
      "miss-you",
    ],
    en: {
      title: "Love letter and anniversary card online",
      description:
        "Send a love letter, an anniversary card or the story of your places together, with your photos, as one private link only the two of you share.",
      name: "Love and anniversaries",
      h1: "Say it to the one you love",
      intro:
        "A Valentine's letter, an anniversary card, a timeline of your story with a photo for each moment, or the places you have been together. Write it your way and send one private link.",
      points: [
        {
          title: "Your story, step by step",
          text: "The memory timeline and the journey card give each moment or place its own photo and words.",
        },
        {
          title: "Private by default",
          text: "Only someone with the link can open it, and you can turn the link off or change it at any time.",
        },
        {
          title: "Small price, in kyat",
          text: "The love designs cost a few thousand kyat, paid by KBZPay or WavePay. The miss-you card is free.",
        },
      ],
      templatesTitle: "Cards for someone you love",
    },
    my: {
      title: "အွန်လိုင်း ချစ်သူ့စာ၊ နှစ်ပတ်လည် ကတ်",
      description:
        "ချစ်သူ့စာ၊ နှစ်ပတ်လည်ကတ် ဒါမှမဟုတ် အတူသွားခဲ့တဲ့ နေရာတွေရဲ့ ဇာတ်လမ်းကို ဓာတ်ပုံတွေနဲ့အတူ နှစ်ယောက်တည်း သိတဲ့ လင့်ခ်တစ်ခုနဲ့ ပို့ပါ။",
      name: "ချစ်သူအတွက်",
      h1: "ချစ်ရတဲ့သူကို ပြောပြလိုက်ပါ",
      intro:
        "ချစ်သူများနေ့ စာ၊ နှစ်ပတ်လည်ကတ်၊ အမှတ်တရ အခိုက်အတန့်တိုင်းကို ဓာတ်ပုံတစ်ပုံစီနဲ့ ပြတဲ့ ဇာတ်လမ်း ဒါမှမဟုတ် အတူရောက်ခဲ့တဲ့ နေရာတွေ။ ကိုယ့်ပုံစံနဲ့ ရေးပြီး ကိုယ်ပိုင် လင့်ခ်တစ်ခုနဲ့ ပို့လိုက်ပါ။",
      points: [
        {
          title: "ဇာတ်လမ်းကို တစ်ဆင့်ချင်း",
          text: "အမှတ်တရ အချိန်ဇယားနဲ့ ခရီးကတ်က အခိုက်အတန့်တိုင်း၊ နေရာတိုင်းကို ကိုယ်ပိုင်ဓာတ်ပုံနဲ့ စကားလုံး ပေးထားတယ်။",
        },
        {
          title: "မူလကတည်းက ကိုယ်ပိုင်",
          text: "လင့်ခ်ရှိတဲ့သူပဲ ဖွင့်လို့ရပြီး လင့်ခ်ကို အချိန်မရွေး ပိတ်လို့၊ ပြောင်းလို့ရတယ်။",
        },
        {
          title: "ကျပ်ငွေနဲ့ ဈေးနှုန်းသက်သာ",
          text: "ချစ်သူ ဒီဇိုင်းတွေက ကျပ်ထောင်ဂဏန်းလောက်ပဲ ကျပြီး KBZPay ဒါမှမဟုတ် WavePay နဲ့ ပေးချေရတယ်။ လွမ်းတယ် ကတ်ကတော့ အခမဲ့ပါ။",
        },
      ],
      templatesTitle: "ချစ်ရတဲ့သူအတွက် ကတ်များ",
    },
  },

  "thank-you": {
    templates: ["thank-you", "appreciation", "congratulations", "friendship", "general-postcard"],
    en: {
      title: "Free online thank you card",
      description:
        "Free thank-you, appreciation and congratulations cards for teachers, colleagues and friends. Add your words and photos and send one link.",
      name: "Thank-you cards",
      h1: "A thank-you card that says it properly",
      intro:
        "For a teacher, a colleague, a friend or anyone who made a difference. Pick a card, write what they did for you, add a photo, and send it in a minute.",
      points: [
        {
          title: "Free",
          text: "Every card on this page is free, and you can try one before making an account.",
        },
        {
          title: "Quick to make",
          text: "Change the words, add a photo or two, and the card is ready to send.",
        },
        {
          title: "They can answer",
          text: "Ask them a question in the card and their reply comes back to you.",
        },
      ],
      templatesTitle: "Thank-you and congratulations cards",
    },
    my: {
      title: "အခမဲ့ အွန်လိုင်း ကျေးဇူးတင်ကတ်",
      description:
        "ဆရာ၊ ဆရာမ၊ လုပ်ဖော်ကိုင်ဖက်နဲ့ သူငယ်ချင်းတွေအတွက် အခမဲ့ ကျေးဇူးတင်ကတ်၊ လေးစားကြောင်း ကတ်၊ ဂုဏ်ယူကြောင်း ကတ်များ။ စကားလုံးနဲ့ ဓာတ်ပုံထည့်ပြီး လင့်ခ်တစ်ခု ပို့ပါ။",
      name: "ကျေးဇူးတင်ကတ်",
      h1: "ကျေးဇူးတင်ကြောင်း သေသေချာချာ ပြောတဲ့ကတ်",
      intro:
        "ဆရာ၊ ဆရာမ၊ လုပ်ဖော်ကိုင်ဖက်၊ သူငယ်ချင်း ဒါမှမဟုတ် ကိုယ့်ဘဝမှာ အရေးပါခဲ့တဲ့ တစ်ယောက်ယောက်အတွက်။ ကတ်တစ်ခုရွေး၊ သူတို့ လုပ်ပေးခဲ့တာကို ရေး၊ ဓာတ်ပုံထည့်ပြီး တစ်မိနစ်အတွင်း ပို့လိုက်ပါ။",
      points: [
        {
          title: "အခမဲ့",
          text: "ဒီစာမျက်နှာက ကတ်တွေ အားလုံး အခမဲ့ဖြစ်ပြီး အကောင့်မဖွင့်ခင် စမ်းကြည့်လို့ရတယ်။",
        },
        {
          title: "မြန်မြန်ဆန်ဆန်",
          text: "စကားလုံးတွေပြောင်း၊ ဓာတ်ပုံတစ်ပုံနှစ်ပုံထည့်လိုက်ရင် ပို့ဖို့ အသင့်ဖြစ်ပြီ။",
        },
        {
          title: "ပြန်ဖြေလို့ရ",
          text: "ကတ်ထဲမှာ မေးခွန်းတစ်ခုမေးထားရင် သူတို့ရဲ့ အဖြေက ကိုယ့်ဆီ ပြန်ရောက်လာတယ်။",
        },
      ],
      templatesTitle: "ကျေးဇူးတင်နဲ့ ဂုဏ်ယူကြောင်း ကတ်များ",
    },
  },
};

/* ---------- Questions and answers on each occasion page ---------- */

export type QA = { q: string; a: string };

/** Answers that hold for every occasion, in both languages. */
const SHARED = {
  en: {
    noAppGuests: {
      q: "Do guests need an app or an account?",
      a: "No. They open the link in their phone's browser, with no app, no account and no VPN.",
    },
    noAppPerson: {
      q: "Does the person I send it to need an app?",
      a: "No. They open the link in their phone's browser, with no app, no account and no VPN.",
    },
    send: {
      q: "How do I send it?",
      a: "Copy the link, or share it straight to Viber, Telegram or Messenger from Eain. Every link has a QR code too.",
    },
    private: {
      q: "Who can see it?",
      a: "Only people who have the link. Search engines never list it, and you can turn the link off or make a new one at any time.",
    },
    pay: {
      q: "How do I pay for a paid design?",
      a: "Prices are in kyat. Pay by KBZPay or WavePay, tell us on the buy page, and we unlock it for your account, usually within a few hours. If it is not unlocked within 24 hours, you get your money back.",
    },
  },
  my: {
    noAppGuests: {
      q: "ဧည့်သည်တွေ app ဒါမှမဟုတ် အကောင့် လိုသလား။",
      a: "မလိုပါဘူး။ ဖုန်းရဲ့ browser ထဲမှာ လင့်ခ်ကို ဖွင့်ရုံပါပဲ။ app၊ အကောင့်၊ VPN တစ်ခုမှ မလိုပါဘူး။",
    },
    noAppPerson: {
      q: "လက်ခံရမယ့်သူက app လိုသလား။",
      a: "မလိုပါဘူး။ ဖုန်းရဲ့ browser ထဲမှာ လင့်ခ်ကို ဖွင့်ရုံပါပဲ။ app၊ အကောင့်၊ VPN တစ်ခုမှ မလိုပါဘူး။",
    },
    send: {
      q: "ဘယ်လို ပို့ရမလဲ။",
      a: "လင့်ခ်ကို ကူးယူပြီး ပို့လို့ရသလို Eain ကနေ Viber၊ Telegram ဒါမှမဟုတ် Messenger ကို တိုက်ရိုက် မျှဝေလို့လည်း ရပါတယ်။ လင့်ခ်တိုင်းမှာ QR ကုဒ်လည်း ပါပါတယ်။",
    },
    private: {
      q: "ဘယ်သူတွေ မြင်နိုင်လဲ။",
      a: "လင့်ခ်ရှိတဲ့သူတွေပဲ မြင်နိုင်ပါတယ်။ Google လို ရှာဖွေရေးစနစ်တွေမှာ ဘယ်တော့မှ မပေါ်ဘဲ လင့်ခ်ကို အချိန်မရွေး ပိတ်လို့၊ အသစ်ပြောင်းလို့ ရပါတယ်။",
    },
    pay: {
      q: "ပိုက်ဆံပေးရတဲ့ ဒီဇိုင်းကို ဘယ်လို ဝယ်ရမလဲ။",
      a: "ဈေးနှုန်းတွေက ကျပ်ငွေနဲ့ပါ။ KBZPay ဒါမှမဟုတ် WavePay နဲ့ ပေးချေပြီး ဝယ်ယူရန် စာမျက်နှာမှာ ပြောပြလိုက်ရင် များသောအားဖြင့် နာရီပိုင်းအတွင်း သင့်အကောင့်အတွက် ဖွင့်ပေးပါတယ်။ ၂၄ နာရီအတွင်း မဖွင့်ပေးနိုင်ရင် ငွေပြန်အမ်းပါတယ်။",
    },
  },
} satisfies Record<"en" | "my", Record<string, QA>>;

/** The questions for each occasion: its own first, then the shared ones that apply. */
export const OCCASION_FAQ: Record<OccasionSlug, Record<"en" | "my", QA[]>> = {
  wedding: {
    en: [
      {
        q: "Can guests say how many people are coming?",
        a: "Yes. Each guest answers coming or not and how many, right inside the invitation. You see the total as the replies arrive.",
      },
      {
        q: "Can I get the guest list as a file?",
        a: "Yes. Download the replies as a file and hand it to the caterer or the hall.",
      },
      {
        q: "What about relatives who prefer paper?",
        a: "Print the invitation's QR code on your paper cards. Scanning it opens the same invitation.",
      },
      SHARED.en.noAppGuests,
      SHARED.en.pay,
    ],
    my: [
      {
        q: "ဧည့်သည်တွေ ဘယ်နှယောက်လာမလဲ ပြောလို့ရလား။",
        a: "ရပါတယ်။ ဧည့်သည်တိုင်း လာမလား မလာဘူးလား၊ ဘယ်နှယောက်လဲ ဆိုတာ ဖိတ်စာထဲမှာတင် ဖြေပေးကြပါတယ်။ အကြောင်းပြန်လာတာနဲ့ စုစုပေါင်းကို ချက်ချင်းမြင်ရပါတယ်။",
      },
      {
        q: "ဧည့်သည်စာရင်းကို ဖိုင်နဲ့ ရနိုင်လား။",
        a: "ရပါတယ်။ အကြောင်းပြန်ချက်တွေကို ဖိုင်နဲ့ ဒေါင်းလုဒ်ဆွဲပြီး စားသောက်ဆိုင် ဒါမှမဟုတ် ခန်းမကို ပေးလို့ရပါတယ်။",
      },
      {
        q: "စာရွက်ဖိတ်စာ ကြိုက်တဲ့ ဆွေမျိုးတွေအတွက်ကော။",
        a: "ဖိတ်စာရဲ့ QR ကုဒ်ကို စာရွက်ဖိတ်စာပေါ်မှာ ရိုက်ထည့်ပါ။ အဲဒါကို scan ဖတ်လိုက်ရင် ဖိတ်စာတစ်ခုတည်းကို ရောက်လာပါတယ်။",
      },
      SHARED.my.noAppGuests,
      SHARED.my.pay,
    ],
  },
  ahlu: {
    en: [
      {
        q: "Can I add the programme and the donors' names?",
        a: "Yes. List each part of the day with its time, and the names of the donors, in the order you want.",
      },
      {
        q: "Will I know how many guests are coming to eat?",
        a: "Yes. Guests reply inside the invitation, so you see the count ahead of the day.",
      },
      SHARED.en.noAppGuests,
      SHARED.en.send,
      SHARED.en.pay,
    ],
    my: [
      {
        q: "အစီအစဉ်နဲ့ အလှူရှင်တွေရဲ့ အမည်ကို ထည့်လို့ရလား။",
        a: "ရပါတယ်။ နေ့တစ်နေ့လုံးရဲ့ အစီအစဉ်ကို အချိန်နဲ့တကွ၊ အလှူရှင်တွေရဲ့ အမည်ကို ကိုယ်လိုချင်တဲ့ အစဉ်အတိုင်း ထည့်လို့ရပါတယ်။",
      },
      {
        q: "စားသောက်ဖို့ ဘယ်နှယောက်လာမလဲ သိနိုင်မလား။",
        a: "သိနိုင်ပါတယ်။ ဧည့်သည်တွေ ဖိတ်စာထဲမှာတင် အကြောင်းပြန်ကြလို့ ပွဲမတိုင်ခင် လူဦးရေကို မြင်ရပါတယ်။",
      },
      SHARED.my.noAppGuests,
      SHARED.my.send,
      SHARED.my.pay,
    ],
  },
  birthday: {
    en: [
      {
        q: "Is the birthday card free?",
        a: "The birthday postcard is free, and you can try it before you make an account. The animated surprises are paid designs, priced in kyat.",
      },
      {
        q: "Can I add our photos?",
        a: "Yes. Add your own photos and write your own message on any birthday card.",
      },
      SHARED.en.noAppPerson,
      SHARED.en.send,
      SHARED.en.private,
    ],
    my: [
      {
        q: "မွေးနေ့ကတ်က အခမဲ့လား။",
        a: "မွေးနေ့ ပို့စကတ်က အခမဲ့ဖြစ်ပြီး အကောင့်မဖွင့်ခင် စမ်းလုပ်ကြည့်လို့ရပါတယ်။ လှုပ်ရှားသက်ဝင်တဲ့ အံ့အားသင့်စရာတွေကတော့ ကျပ်ငွေနဲ့ ဝယ်ရတဲ့ ဒီဇိုင်းတွေပါ။",
      },
      {
        q: "ကျွန်တော်တို့ ဓာတ်ပုံတွေ ထည့်လို့ရလား။",
        a: "ရပါတယ်။ ဘယ်မွေးနေ့ကတ်မှာမဆို ကိုယ့်ဓာတ်ပုံတွေ ထည့်ပြီး ကိုယ့်ဆုတောင်းစကားကို ရေးလို့ရပါတယ်။",
      },
      SHARED.my.noAppPerson,
      SHARED.my.send,
      SHARED.my.private,
    ],
  },
  party: {
    en: [
      {
        q: "Are party invitations free?",
        a: "Yes. Every invitation on this page is free, and you can try one before you make an account.",
      },
      {
        q: "Can I ask guests my own question?",
        a: "Yes. Add a question to the invitation, like what they would like to eat, and their answers come back with their reply.",
      },
      SHARED.en.noAppGuests,
      SHARED.en.send,
    ],
    my: [
      {
        q: "ပွဲဖိတ်စာတွေ အခမဲ့လား။",
        a: "ဟုတ်ပါတယ်။ ဒီစာမျက်နှာက ဖိတ်စာတွေ အားလုံး အခမဲ့ဖြစ်ပြီး အကောင့်မဖွင့်ခင် စမ်းကြည့်လို့ရပါတယ်။",
      },
      {
        q: "ဧည့်သည်တွေကို ကိုယ့်မေးခွန်းကိုယ် မေးလို့ရလား။",
        a: "ရပါတယ်။ ဘာစားချင်လဲ ဆိုတာမျိုး မေးခွန်းတစ်ခု ဖိတ်စာထဲ ထည့်ထားရင် သူတို့ရဲ့ အဖြေတွေက အကြောင်းပြန်ချက်နဲ့အတူ ကိုယ့်ဆီ ရောက်လာပါတယ်။",
      },
      SHARED.my.noAppGuests,
      SHARED.my.send,
    ],
  },
  love: {
    en: [
      {
        q: "Can I tell our story with a photo for each moment?",
        a: "Yes. The memory timeline gives every moment its own photo and words, and the journey card does the same for each place you went together.",
      },
      SHARED.en.private,
      SHARED.en.pay,
      SHARED.en.noAppPerson,
    ],
    my: [
      {
        q: "အခိုက်အတန့်တိုင်းကို ဓာတ်ပုံတစ်ပုံစီနဲ့ ဇာတ်လမ်းပြောလို့ရလား။",
        a: "ရပါတယ်။ အမှတ်တရ အချိန်ဇယားက အခိုက်အတန့်တိုင်းကို ကိုယ်ပိုင်ဓာတ်ပုံနဲ့ စကားလုံး ပေးထားပြီး ခရီးကတ်ကလည်း အတူသွားခဲ့တဲ့ နေရာတိုင်းအတွက် အဲဒီလိုပါပဲ။",
      },
      SHARED.my.private,
      SHARED.my.pay,
      SHARED.my.noAppPerson,
    ],
  },
  "thank-you": {
    en: [
      {
        q: "Are thank-you cards free?",
        a: "Yes. Every card on this page is free, and you can try one before you make an account.",
      },
      {
        q: "Can they write back?",
        a: "Yes. Ask them a question in the card and their answer comes back to you.",
      },
      SHARED.en.noAppPerson,
      SHARED.en.send,
    ],
    my: [
      {
        q: "ကျေးဇူးတင်ကတ်တွေ အခမဲ့လား။",
        a: "ဟုတ်ပါတယ်။ ဒီစာမျက်နှာက ကတ်တွေ အားလုံး အခမဲ့ဖြစ်ပြီး အကောင့်မဖွင့်ခင် စမ်းကြည့်လို့ရပါတယ်။",
      },
      {
        q: "သူတို့ ပြန်စာရေးလို့ရလား။",
        a: "ရပါတယ်။ ကတ်ထဲမှာ မေးခွန်းတစ်ခု မေးထားရင် သူတို့ရဲ့ အဖြေက ကိုယ့်ဆီ ပြန်ရောက်လာပါတယ်။",
      },
      SHARED.my.noAppPerson,
      SHARED.my.send,
    ],
  },
};
