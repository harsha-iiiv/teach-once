import { mutation } from "./_generated/server";
import { v } from "convex/values";

const UPDATE_STEPS = [
  {
    id: "open-settings",
    order: 0,
    intent: "Open the Settings app",
    title: "Open Settings",
    targetLabel: "Settings",
    targetDescription: "The grey gear icon on the home screen",
    screen: "home",
    voiceLineEn: "Open Settings.",
    voiceLineTe: "Settings open cheyandi.",
    fallbackLabels: ["Settings", "Phone settings"],
    status: "verified" as const,
  },
  {
    id: "tap-general",
    order: 1,
    intent: "Open the General settings section",
    title: "Tap General",
    targetLabel: "General",
    targetDescription: "The row labelled General in the Settings list",
    screen: "settings",
    voiceLineEn: "Scroll down and tap General.",
    voiceLineTe: "General meeda tap cheyandi.",
    fallbackLabels: ["General", "System"],
    status: "verified" as const,
  },
  {
    id: "tap-software-update",
    order: 2,
    intent: "Open the software update screen",
    title: "Tap Software Update",
    targetLabel: "Software Update",
    targetDescription: "The row labelled Software Update",
    screen: "general",
    voiceLineEn: "Tap Software Update.",
    voiceLineTe: "Software Update meeda tap cheyandi.",
    fallbackLabels: ["Software Update", "System update", "Software update"],
    status: "verified" as const,
  },
  {
    id: "tap-download",
    order: 3,
    intent: "Start the update download and install",
    title: "Tap Download and Install",
    targetLabel: "Download and Install",
    targetDescription: "The blue button at the bottom of the update screen",
    screen: "software_update",
    voiceLineEn: "Tap Download and Install, then wait for it to finish.",
    voiceLineTe: "Download and Install meeda tap cheyandi, tarvata wait cheyandi.",
    fallbackLabels: ["Download and Install", "Download & Install", "Install Now"],
    status: "verified" as const,
  },
];

const WIFI_STEPS = [
  {
    id: "open-settings",
    order: 0,
    intent: "Open the Settings app",
    title: "Open Settings",
    targetLabel: "Settings",
    targetDescription: "The grey gear icon on the home screen",
    screen: "home",
    voiceLineEn: "Open Settings.",
    voiceLineTe: "Settings open cheyandi.",
    fallbackLabels: ["Settings"],
    status: "verified" as const,
  },
  {
    id: "tap-wifi",
    order: 1,
    intent: "Open the Wi-Fi settings",
    title: "Tap Wi-Fi",
    targetLabel: "Wi-Fi",
    targetDescription: "The row labelled Wi-Fi near the top of Settings",
    screen: "settings",
    voiceLineEn: "Tap Wi-Fi.",
    voiceLineTe: "Wi-Fi meeda tap cheyandi.",
    fallbackLabels: ["Wi-Fi", "Wifi", "Connections"],
    status: "verified" as const,
  },
  {
    id: "pick-network",
    order: 2,
    intent: "Choose the home network",
    title: "Tap your home network",
    targetLabel: "ReddyHome",
    targetDescription: "Your home Wi-Fi name in the list",
    screen: "wifi",
    voiceLineEn: "Tap ReddyHome and wait for the tick.",
    voiceLineTe: "ReddyHome meeda tap cheyandi.",
    fallbackLabels: ["ReddyHome"],
    status: "verified" as const,
  },
];

const PHOTO_STEPS = [
  {
    id: "open-photos",
    order: 0,
    intent: "Open the Photos app",
    title: "Open Photos",
    targetLabel: "Photos",
    targetDescription: "The colourful flower icon on the home screen",
    screen: "home",
    voiceLineEn: "Open Photos.",
    voiceLineTe: "Photos open cheyandi.",
    fallbackLabels: ["Photos", "Gallery"],
    status: "verified" as const,
  },
  {
    id: "pick-photo",
    order: 1,
    intent: "Choose the photo to share",
    title: "Tap a photo",
    targetLabel: "Photo",
    targetDescription: "Any photo in the gallery",
    screen: "photos",
    voiceLineEn: "Tap the photo you want to share.",
    voiceLineTe: "Share cheyalsina photo meeda tap cheyandi.",
    fallbackLabels: ["Photo"],
    status: "verified" as const,
  },
  {
    id: "tap-share",
    order: 2,
    intent: "Open the share sheet",
    title: "Tap Share",
    targetLabel: "Share",
    targetDescription: "The share icon at the bottom of the photo",
    screen: "photo_detail",
    voiceLineEn: "Tap Share, then choose WhatsApp.",
    voiceLineTe: "Share meeda tap cheyandi, tarvata WhatsApp select cheyandi.",
    fallbackLabels: ["Share"],
    status: "verified" as const,
  },
];

const WHATSAPP_STEPS = [
  {
    id: "open-whatsapp",
    order: 0,
    intent: "Open the WhatsApp app",
    title: "Open WhatsApp",
    targetLabel: "WhatsApp",
    targetDescription: "The green chat-bubble icon on the home screen",
    screen: "home",
    voiceLineEn: "Open WhatsApp.",
    voiceLineTe: "WhatsApp open cheyandi.",
    fallbackLabels: ["WhatsApp", "Chat"],
    status: "verified" as const,
  },
  {
    id: "open-family-chat",
    order: 1,
    intent: "Open the family group chat",
    title: "Open Reddy Family",
    targetLabel: "Reddy Family Group",
    targetDescription: "The family group at the top of the chat list",
    screen: "whatsapp",
    voiceLineEn: "Tap Reddy Family.",
    voiceLineTe: "Reddy Family meeda tap cheyandi.",
    fallbackLabels: ["Reddy Family Group", "Reddy Family"],
    status: "drifted" as const,
  },
  {
    id: "start-video-call",
    order: 2,
    intent: "Start a video call with the grandkids",
    title: "Tap Video call",
    targetLabel: "Video call",
    targetDescription: "The video camera icon at the top right of the chat",
    screen: "whatsapp_chat",
    voiceLineEn: "Tap the video camera at the top right.",
    voiceLineTe: "Pai kudi vaipu unna video camera meeda tap cheyandi.",
    fallbackLabels: ["Video call", "Video"],
    status: "verified" as const,
  },
];

const PHONEPE_STEPS = [
  {
    id: "open-phonepe",
    order: 0,
    intent: "Open the PhonePe app",
    title: "Open PhonePe",
    targetLabel: "PhonePe",
    targetDescription: "The purple PhonePe icon on the home screen",
    screen: "home",
    voiceLineEn: "Open PhonePe.",
    voiceLineTe: "PhonePe open cheyandi.",
    fallbackLabels: ["PhonePe", "Phone Pe"],
    status: "verified" as const,
  },
  {
    id: "tap-send-money",
    order: 1,
    intent: "Start a new payment",
    title: "Tap Send money",
    targetLabel: "Send money",
    targetDescription: "The first purple button under the balance",
    screen: "phonepe",
    voiceLineEn: "Tap Send money.",
    voiceLineTe: "Send money meeda tap cheyandi.",
    fallbackLabels: ["Send money", "Send Money", "Pay"],
    status: "verified" as const,
  },
  {
    id: "pick-ravi",
    order: 2,
    intent: "Choose the milkman from saved contacts",
    title: "Tap Ravi Kumar",
    targetLabel: "Ravi Kumar",
    targetDescription: "Ravi Kumar in the saved contacts list",
    screen: "phonepe_send",
    voiceLineEn: "Tap Ravi Kumar.",
    voiceLineTe: "Ravi Kumar meeda tap cheyandi.",
    fallbackLabels: ["Ravi Kumar (Milkman)", "Ravi Kumar"],
    status: "verified" as const,
  },
  {
    id: "confirm-pay",
    order: 3,
    intent: "Check the name and amount, then pay",
    title: "Tap Pay ₹500",
    targetLabel: "Pay ₹500",
    targetDescription: "The purple Pay button at the bottom",
    screen: "phonepe_confirm",
    voiceLineEn: "Check the name and amount, then tap Pay 500.",
    voiceLineTe: "Peru mariyu amount check chesi, Pay 500 meeda tap cheyandi.",
    fallbackLabels: ["Pay ₹500", "Pay 500", "Pay"],
    status: "verified" as const,
  },
];

const CHATGPT_STEPS = [
  {
    id: "open-play-store",
    order: 0,
    intent: "Open the Play Store",
    title: "Open Play Store",
    targetLabel: "Play Store",
    targetDescription: "The colorful triangle icon on the Home screen",
    screen: "home",
    voiceLineEn: "Open the Play Store.",
    voiceLineTe: "Play Store open cheyandi.",
    fallbackLabels: ["Play Store", "Google Play", "Play Store app"],
    status: "verified" as const,
  },
  {
    id: "search-chatgpt",
    order: 1,
    intent: "Search the Play Store for ChatGPT",
    title: "Tap Search",
    targetLabel: "Search",
    targetDescription: "The search bar at the top of the Play Store",
    screen: "play_store",
    voiceLineEn: "Tap Search and type ChatGPT.",
    voiceLineTe: "Search meeda tap chesi, ChatGPT ani type cheyandi.",
    fallbackLabels: ["Search", "Search apps", "Search apps & games"],
    status: "verified" as const,
  },
  {
    id: "pick-chatgpt",
    order: 2,
    intent: "Choose ChatGPT from the results",
    title: "Tap ChatGPT",
    targetLabel: "ChatGPT",
    targetDescription: "The first result in the Play Store",
    screen: "play_store_results",
    voiceLineEn: "Tap ChatGPT.",
    voiceLineTe: "ChatGPT meeda tap cheyandi.",
    fallbackLabels: ["ChatGPT", "ChatGPT - OpenAI"],
    status: "verified" as const,
  },
  {
    id: "install-chatgpt",
    order: 3,
    intent: "Install ChatGPT",
    title: "Tap Install",
    targetLabel: "Install",
    targetDescription: "The green Install button on the ChatGPT page",
    screen: "play_store_detail",
    voiceLineEn: "Tap Install and wait for it to finish.",
    voiceLineTe: "Install meeda tap cheyandi, tarvata wait cheyandi.",
    fallbackLabels: ["Install", "Get", "Update"],
    status: "verified" as const,
  },
  {
    id: "sign-in",
    order: 4,
    intent: "Sign in with Google",
    title: "Tap Sign in with Google",
    targetLabel: "Sign in with Google",
    targetDescription: "The white button under the greeting",
    screen: "chatgpt",
    voiceLineEn: "Tap Sign in with Google.",
    voiceLineTe: "Sign in with Google meeda tap cheyandi.",
    fallbackLabels: ["Sign in with Google", "Continue with Google", "Log in"],
    status: "verified" as const,
  },
  {
    id: "pick-amma",
    order: 5,
    intent: "Choose Amma's Google account",
    title: "Tap Amma",
    targetLabel: "Amma",
    targetDescription: "Amma's account in the Google list",
    screen: "chatgpt_google",
    voiceLineEn: "Tap your name, Amma.",
    voiceLineTe: "Amma meeda tap cheyandi.",
    fallbackLabels: ["Amma", "amma.reddy@gmail.com"],
    status: "verified" as const,
  },
  {
    id: "allow-access",
    order: 6,
    intent: "Allow ChatGPT to use the Google account",
    title: "Tap Continue",
    targetLabel: "Continue",
    targetDescription: "The blue Continue button at the bottom",
    screen: "chatgpt_consent",
    voiceLineEn: "Tap Continue.",
    voiceLineTe: "Continue meeda tap cheyandi.",
    fallbackLabels: ["Continue", "Allow", "I agree"],
    status: "verified" as const,
  },
  {
    id: "generate-image",
    order: 7,
    intent: "Start creating an image",
    title: "Tap Generate an image",
    targetLabel: "Generate an image",
    targetDescription: "The first blue suggestion chip under the greeting",
    screen: "chatgpt_home",
    voiceLineEn: "Tap Generate an image.",
    voiceLineTe: "Generate an image meeda tap cheyandi.",
    fallbackLabels: ["Create image", "Generate image", "Make an image"],
    status: "verified" as const,
  },
  {
    id: "tap-generate",
    order: 8,
    intent: "Create the picture",
    title: "Tap Generate",
    targetLabel: "Generate",
    targetDescription: "The blue Generate button under the prompt",
    screen: "chatgpt_prompt",
    voiceLineEn: "Tap Generate and wait for the picture.",
    voiceLineTe: "Generate meeda tap cheyandi, picture kosam wait cheyandi.",
    fallbackLabels: ["Generate", "Create", "Go"],
    status: "verified" as const,
  },
  {
    id: "share-picture",
    order: 9,
    intent: "Share the picture with the family",
    title: "Tap Share",
    targetLabel: "Share",
    targetDescription: "The blue Share button under the picture",
    screen: "chatgpt_result",
    voiceLineEn: "Tap Share to send it to the family.",
    voiceLineTe: "Share meeda tap cheyandi.",
    fallbackLabels: ["Share", "Send", "Share image"],
    status: "verified" as const,
  },
];

export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("families").first();
    if (existing) {
      return existing._id;
    }

    const now = Date.now();
    const minute = 1000 * 60;
    const hour = minute * 60;
    const familyId = await ctx.db.insert("families", {
      name: "The Reddys",
      createdAt: now,
    });

    const harshaId = await ctx.db.insert("members", {
      familyId,
      name: "Harsha",
      role: "kid",
      device: "iPhone 15 Pro",
      os: "iOS 18.2",
      language: "English",
      avatarColor: "#0F766E",
      supermemoryTag: "harsha",
    });

    const ammaId = await ctx.db.insert("members", {
      familyId,
      name: "Amma",
      role: "parent",
      device: "Galaxy S24",
      os: "Android 15 · One UI 7",
      language: "Telugu",
      avatarColor: "#F59E0B",
      supermemoryTag: "amma",
    });

    // Inserted oldest first: procedures:list returns newest first, so the
    // dashboard shows Video call → Make a picture with ChatGPT → Send money →
    // Connect to Wi-Fi → Update → Share.
    const photoId = await ctx.db.insert("procedures", {
      familyId,
      title: "Share a photo",
      description: "Send a photo from the gallery to the family WhatsApp group.",
      createdBy: harshaId,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      status: "completed",
      steps: PHOTO_STEPS,
      transcript:
        "Open Photos. Tap the photo you want to share. Tap Share, then choose WhatsApp.",
      officialDocUrl: "https://support.google.com/photos/answer/9292998",
      officialDocTitle: "Google Photos Help · Share photos",
      verifiedBy: "Checked on Galaxy S24 emulator",
      createdAt: now - 72 * hour,
      updatedAt: now - 20 * hour,
    });

    const updateId = await ctx.db.insert("procedures", {
      familyId,
      title: "Update phone software",
      description:
        "Keep Amma's Galaxy S24 on the latest security patch without a phone call.",
      createdBy: harshaId,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      status: "ready",
      steps: UPDATE_STEPS,
      transcript:
        "Open Settings. Scroll down and tap General. Tap Software Update. Tap Download and Install, then wait for it to finish.",
      officialDocUrl: "https://support.apple.com/en-us/108958",
      officialDocTitle: "Apple Support · Update your iPhone",
      verifiedBy: "Checked on iPhone 15 Pro simulator",
      createdAt: now - 26 * hour,
      updatedAt: now - 2 * hour,
    });

    const wifiId = await ctx.db.insert("procedures", {
      familyId,
      title: "Connect to Wi-Fi",
      description: "Join the ReddyHome network when Amma visits.",
      createdBy: harshaId,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      status: "completed",
      steps: WIFI_STEPS,
      transcript: "Open Settings. Tap Wi-Fi. Tap ReddyHome and wait for the tick.",
      officialDocUrl: "https://support.google.com/android/answer/9075847",
      officialDocTitle: "Android Help · Connect to Wi-Fi",
      verifiedBy: "Checked on Galaxy S24 emulator",
      createdAt: now - 8 * hour,
      updatedAt: now - 6 * hour,
    });

    const phonepeId = await ctx.db.insert("procedures", {
      familyId,
      title: "Send money safely",
      description:
        "Pay the milkman Ravi Kumar ₹500 on PhonePe — with a name-and-amount check before paying.",
      createdBy: harshaId,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      status: "ready",
      steps: PHONEPE_STEPS,
      transcript:
        "Open PhonePe. Tap Send money. Tap Ravi Kumar. Check the name and amount, then tap Pay 500.",
      officialDocUrl: "https://www.phonepe.com/support/",
      officialDocTitle: "PhonePe Support · Send money",
      verifiedBy: "Checked on Galaxy S24 emulator",
      createdAt: now - 3 * hour,
      updatedAt: now - 3 * hour,
    });

    await ctx.db.insert("procedures", {
      familyId,
      title: "Make a picture with ChatGPT",
      description:
        "Install ChatGPT from the Play Store, sign in with Google, and make a picture of a cat in space to share with the grandkids.",
      createdBy: harshaId,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      status: "ready",
      steps: CHATGPT_STEPS,
      transcript:
        "Open Play Store. Search for ChatGPT. Tap ChatGPT. Tap Install. Open ChatGPT. Sign in with Google. Choose Amma. Continue. Tap Generate an image. Tap Generate. Tap Share.",
      officialDocUrl: "https://support.google.com/googleplay/answer/113412",
      officialDocTitle: "Google Play Help · Download apps & games",
      verifiedBy: "Checked on Galaxy S24 emulator",
      createdAt: now - 4 * hour,
      updatedAt: now - 4 * hour,
    });

    const whatsappId = await ctx.db.insert("procedures", {
      familyId,
      title: "Video call the grandkids",
      description:
        "Start a video call with Aarav and Ananya on WhatsApp — no phone call to Harsha needed.",
      createdBy: harshaId,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      status: "sent",
      steps: WHATSAPP_STEPS,
      transcript:
        "Open WhatsApp. Tap Reddy Family. Tap the video camera at the top right to start a video call with the grandkids.",
      officialDocUrl: "https://faq.whatsapp.com/",
      officialDocTitle: "WhatsApp Help Center · Video calls",
      verifiedBy: "Checked on Galaxy S24 emulator",
      createdAt: now - 12 * minute,
      updatedAt: now - 2 * minute,
    });

    // Share a photo — completed win with one wrong tap on Delete.
    const photoSessionId = await ctx.db.insert("sessions", {
      procedureId: photoId,
      parentId: ammaId,
      status: "completed",
      currentStep: 3,
      startedAt: now - 21 * hour,
      completedAt: now - 20 * hour,
    });
    const photoEvents = [
      {
        type: "started" as const,
        stepIndex: 0,
        message: "Guide opened on Amma's phone.",
        at: now - 21 * hour,
      },
      {
        type: "step_completed" as const,
        stepIndex: 0,
        message: "Step 1 done: Open Photos",
        at: now - 21 * hour + 38 * 1000,
      },
      {
        type: "step_completed" as const,
        stepIndex: 1,
        message: "Step 2 done: Tap a photo",
        at: now - 21 * hour + 95 * 1000,
      },
      {
        type: "wrong_tap" as const,
        stepIndex: 2,
        message: "Tapped “Delete” — gentle correction shown.",
        at: now - 21 * hour + 140 * 1000,
      },
      {
        type: "step_completed" as const,
        stepIndex: 2,
        message: "Step 3 done: Tap Share",
        at: now - 21 * hour + 200 * 1000,
      },
      {
        type: "completed" as const,
        stepIndex: 3,
        message: "Amma finished Share a photo in 4 min 12 s.",
        at: now - 20 * hour,
      },
    ];
    for (const event of photoEvents) {
      await ctx.db.insert("sessionEvents", {
        sessionId: photoSessionId,
        type: event.type,
        stepIndex: event.stepIndex,
        message: event.message,
        createdAt: event.at,
      });
    }

    // Connect to Wi-Fi — completed after tapping Bluetooth by mistake.
    const wifiSessionId = await ctx.db.insert("sessions", {
      procedureId: wifiId,
      parentId: ammaId,
      status: "completed",
      currentStep: 3,
      startedAt: now - 6 * hour - 3 * minute,
      completedAt: now - 6 * hour,
    });
    const wifiEvents = [
      {
        type: "started" as const,
        stepIndex: 0,
        message: "Guide opened on Amma's phone.",
        at: now - 6 * hour - 3 * minute,
      },
      {
        type: "step_completed" as const,
        stepIndex: 0,
        message: "Step 1 done: Open Settings",
        at: now - 6 * hour - 2 * minute - 30 * 1000,
      },
      {
        type: "wrong_tap" as const,
        stepIndex: 1,
        message: "Tapped “Bluetooth” — gentle correction shown.",
        at: now - 6 * hour - 2 * minute,
      },
      {
        type: "step_completed" as const,
        stepIndex: 1,
        message: "Step 2 done: Tap Wi-Fi",
        at: now - 6 * hour - 90 * 1000,
      },
      {
        type: "step_completed" as const,
        stepIndex: 2,
        message: "Step 3 done: Tap your home network",
        at: now - 6 * hour - 20 * 1000,
      },
      {
        type: "completed" as const,
        stepIndex: 3,
        message: "Amma finished Connect to Wi-Fi in 3 min 08 s.",
        at: now - 6 * hour,
      },
    ];
    for (const event of wifiEvents) {
      await ctx.db.insert("sessionEvents", {
        sessionId: wifiSessionId,
        type: event.type,
        stepIndex: event.stepIndex,
        message: event.message,
        createdAt: event.at,
      });
    }

    // Video call the grandkids — live right now, on step 3 of 3.
    const whatsappSessionId = await ctx.db.insert("sessions", {
      procedureId: whatsappId,
      parentId: ammaId,
      status: "in_progress",
      currentStep: 2,
      startedAt: now - 4 * minute,
    });
    const whatsappEvents = [
      {
        type: "started" as const,
        stepIndex: 0,
        message: "Guide opened on Amma's phone.",
        at: now - 4 * minute,
      },
      {
        type: "step_completed" as const,
        stepIndex: 0,
        message: "Step 1 done: Open WhatsApp",
        at: now - 3 * minute - 20 * 1000,
      },
      {
        type: "wrong_tap" as const,
        stepIndex: 1,
        message: "Tapped “Aarav & Ananya” — gentle correction shown.",
        at: now - 3 * minute,
      },
      {
        type: "stuck" as const,
        stepIndex: 1,
        message: "Amma asked: “Where is the family group?”",
        at: now - 2 * minute - 40 * 1000,
      },
      {
        type: "recovered" as const,
        stepIndex: 1,
        message: "The button moved — it's now under Reddy Family Group.",
        at: now - 2 * minute - 20 * 1000,
      },
      {
        type: "step_completed" as const,
        stepIndex: 1,
        message: "Step 2 done: Open Reddy Family",
        at: now - 2 * minute,
      },
    ];
    for (const event of whatsappEvents) {
      await ctx.db.insert("sessionEvents", {
        sessionId: whatsappSessionId,
        type: event.type,
        stepIndex: event.stepIndex,
        message: event.message,
        createdAt: event.at,
      });
    }

    const memories: Array<{
      kind: "device" | "language" | "struggle" | "preference";
      content: string;
    }> = [
      {
        kind: "device",
        content: "Samsung Galaxy S24, Android 15 (One UI 7)",
      },
      {
        kind: "language",
        content: "Telugu (te-IN); reads English labels slowly",
      },
      {
        kind: "struggle",
        content:
          "Looks for 'Software Update' under Settings; after the One UI 7 update it moved to 'System update'",
      },
      {
        kind: "preference",
        content: "Prefers voice guidance over reading; likes short sentences",
      },
      {
        kind: "preference",
        content:
          "Uses reading glasses — finds large icons and buttons faster than small text",
      },
      {
        kind: "struggle",
        content:
          "Gets nervous when a screen looks different from what she practised; reassure her first, then point to the green ring",
      },
      {
        kind: "preference",
        content:
          "Pays milkman Ravi Kumar ₹500 on the 1st of every month on PhonePe; always checks the payee name and amount before paying",
      },
      {
        kind: "preference",
        content:
          "Video calls grandchildren Aarav (8) and Ananya (5) in Hyderabad on WhatsApp every evening",
      },
      {
        kind: "preference",
        content:
          "Wants to learn ChatGPT to make pictures for the grandkids; taps the biggest blue button and likes one short step at a time",
      },
    ];
    for (const memory of memories) {
      await ctx.db.insert("memories", {
        memberId: ammaId,
        kind: memory.kind,
        content: memory.content,
        createdAt: now - 48 * hour,
      });
    }

    const notifications = [
      {
        title: "Amma did it 🎉",
        body: "She shared a photo to the family group without calling you.",
        read: true,
        at: now - 20 * hour,
      },
      {
        title: "Amma did it 🎉",
        body: "She connected to ReddyHome Wi-Fi all by herself — one wrong tap, then recovered.",
        read: false,
        at: now - 6 * hour,
      },
      {
        title: "Amma did it 🎉",
        body: "She connected her Bluetooth earbuds all by herself — no phone call needed.",
        read: true,
        at: now - 72 * hour,
      },
    ];
    for (const notification of notifications) {
      await ctx.db.insert("notifications", {
        familyId,
        memberId: harshaId,
        title: notification.title,
        body: notification.body,
        read: notification.read,
        createdAt: notification.at,
      });
    }

    return familyId;
  },
});

export const resetDemo = mutation({
  args: {},
  handler: async (ctx) => {
    for (const table of [
      "notifications",
      "memories",
      "sessionEvents",
      "sessions",
      "procedures",
      "members",
      "families",
    ] as const) {
      const rows = await ctx.db.query(table).collect();
      for (const row of rows) {
        await ctx.db.delete(row._id);
      }
    }
    return null;
  },
});
