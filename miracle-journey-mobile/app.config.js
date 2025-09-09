module.exports = {
  expo: {
    name: "Miracle Journey",
    slug: "miracle-journey-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "dark",
    newArchEnabled: true,
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#1a1a2e",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.miraclejourney.app",
      googleServicesFile: "./GoogleService-Info.plist",
      config: {
        googleSignIn: {
          reservedClientId:
            "com.googleusercontent.apps.1068365773021-hs2t5u3emo7lt81ao0f752t6avprsamb",
        },
      },
      infoPlist: {
        CFBundleURLTypes: [
          {
            CFBundleURLName: "com.miraclejourney.app",
            CFBundleURLSchemes: ["miraclejourney"],
          },
        ],
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#1a1a2e",
      },
      edgeToEdgeEnabled: true,
      package: "com.miraclejourney.app",
      intentFilters: [
        {
          action: "VIEW",
          category: ["BROWSABLE", "DEFAULT"],
          data: {
            scheme: "miraclejourney",
          },
        },
      ],
    },
    web: {
      favicon: "./assets/favicon.png",
      bundler: "metro",
      output: "single",
      inject: {
        html: '<link rel="stylesheet" href="./web-responsive.css">',
      },
    },
    plugins: [
      [
        "expo-notifications",
        {
          color: "#667eea",
        },
      ],
      // Removed expo-secure-store and expo-web-browser as they don't need config plugins
      // They can be used directly in the code without being in the plugins array
    ],
    scheme: "miraclejourney",
    cli: {
      appVersionSource: "appVersion",
    },
    extra: {
      eas: {
        projectId: "129758af-b4ed-481e-8247-e3d745e07ba0",
      },
    },
  },
};
