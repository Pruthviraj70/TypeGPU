import { type } from 'arktype';
import { readPackageJSON } from 'pkg-types';

const PublishTags = ['alpha', 'beta', 'rc', 'nightly', 'canary'] as const;

const PublishTag = type.or('undefined', ...PublishTags.map((tag) => `"${tag}"` as const));

const packageJSON = await readPackageJSON();
// pnpm strips `npm_config_*` from the environment of scripts, so the tag has its own variable
const chosenPublishTag = PublishTag.assert(process.env.PUBLISH_TAG);

export function verifyPublishTag() {
  let tagVerified = false;
  for (const tag of PublishTags) {
    if (new RegExp(`-${tag}[.-]`).test(packageJSON.version ?? '')) {
      if (tag !== chosenPublishTag) {
        throw new Error(
          `Publishing under a mismatched tag "${chosenPublishTag}" for version ${packageJSON.version}. Use PUBLISH_TAG=${tag} pnpm publish --tag ${tag}`,
        );
      }

      tagVerified = true;
      break;
    }
  }

  if (!tagVerified && chosenPublishTag !== undefined) {
    throw new Error(
      `Publishing under a mismatched tag "${chosenPublishTag}" for version ${packageJSON.version}.`,
    );
  }
}
