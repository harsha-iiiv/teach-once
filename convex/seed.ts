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
    status: "pending" as const,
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
    status: "pending" as const,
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

export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("families").first();
    if (existing) {
      return existing._id;
    }

    const now = Date.now();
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
      verifiedBy: "Revyl agent · iPhone 15 Pro simulator",
      createdAt: now - 1000 * 60 * 60 * 26,
      updatedAt: now - 1000 * 60 * 60 * 2,
    });

    await ctx.db.insert("procedures", {
      familyId,
      title: "Connect to Wi-Fi",
      description: "Join the ReddyHome network when Amma visits.",
      createdBy: harshaId,
      sourceDevice: "iPhone 15 Pro · iOS 18.2",
      targetDevice: "Galaxy S24 · Android 15",
      language: "Telugu",
      status: "draft",
      steps: WIFI_STEPS,
      transcript: "Open Settings. Tap Wi-Fi. Tap ReddyHome and wait for the tick.",
      createdAt: now - 1000 * 60 * 60 * 5,
      updatedAt: now - 1000 * 60 * 60 * 5,
    });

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
      verifiedBy: "Revyl agent · Galaxy S24 emulator",
      createdAt: now - 1000 * 60 * 60 * 72,
      updatedAt: now - 1000 * 60 * 60 * 20,
    });

    const photoSessionId = await ctx.db.insert("sessions", {
      procedureId: photoId,
      parentId: ammaId,
      status: "completed",
      currentStep: 3,
      startedAt: now - 1000 * 60 * 60 * 21,
      completedAt: now - 1000 * 60 * 60 * 20,
    });

    await ctx.db.insert("sessionEvents", {
      sessionId: photoSessionId,
      type: "completed",
      stepIndex: 3,
      message: "Amma finished Share a photo in 4 min 12 s.",
      createdAt: now - 1000 * 60 * 60 * 20,
    });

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
    ];
    for (const memory of memories) {
      await ctx.db.insert("memories", {
        memberId: ammaId,
        kind: memory.kind,
        content: memory.content,
        createdAt: now - 1000 * 60 * 60 * 48,
      });
    }

    await ctx.db.insert("notifications", {
      familyId,
      memberId: harshaId,
      title: "Amma did it 🎉",
      body: "She shared a photo to the family group without calling you.",
      read: true,
      createdAt: now - 1000 * 60 * 60 * 20,
    });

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
