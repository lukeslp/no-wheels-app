// The web build is served from a subpath (dr.eamer.dev/nowheels/), so web exports and the dev
// server need `experiments.baseUrl`. Native release builds must not get it: `expo export:embed`
// (run by Xcode's "Bundle React Native code and images" phase and by Gradle) applies baseUrl to
// asset paths as well, which put iOS assets in `NoWheels.app/nowheels/`. On a case-insensitive
// disk that folder collides with the `NoWheels` executable, and the build failed with ENOTDIR.
const WEB_BASE_URL = "/nowheels";

const isNativeEmbed = process.argv.includes("export:embed");

module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(isNativeEmbed ? {} : { baseUrl: WEB_BASE_URL }),
  },
});
