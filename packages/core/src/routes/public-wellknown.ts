import { z } from 'zod';

import koaGuard from '#src/middleware/koa-guard.js';
import type TenantContext from '#src/tenants/TenantContext.js';

import type { AnonymousRouter } from './types.js';

/**
 * Initialize public well-known APIs.
 * The target path is `/.well-known`. Without the `/api` prefix, which is not designed for our internal use.
 * This is used for other parties to get the well-known information,
 * for example, webauthn related origins for Browser. The protocol is fixed to `https://{domain}/.well-known/webauthn`,
 * @see https://passkeys.dev/docs/advanced/related-origins/
 *
 * So this route is not conflict with the routes in `./well-known/index.ts`.
 */
export default function publicWellKnownRoutes<T extends AnonymousRouter>(
  router: T,
  { queries }: TenantContext
) {
  const {
    accountCenters: { findDefaultAccountCenter },
  } = queries;

  router.get('/assetlinks.json', (ctx) => {
    if (ctx.hostname.toLowerCase() !== 'auth.app.nbtca.space') {
      ctx.status = 404;
      return;
    }

    ctx.body = [
      {
        relation: [
          'delegate_permission/common.handle_all_urls',
          'delegate_permission/common.get_login_creds',
        ],
        target: {
          namespace: 'android_app',
          package_name: 'space.nbtca.app.md3',
          sha256_cert_fingerprints: [
            'FD:5E:B6:08:57:4D:BA:05:1A:A2:9C:DF:91:94:8B:25:4E:70:7E:BC:87:CF:12:13:88:A2:5E:8E:3C:20:70:DA',
          ],
        },
      },
    ];
  });

  router.get(
    '/webauthn',
    koaGuard({
      response: z.object({ origins: z.string().array() }),
      status: 200,
    }),
    async (ctx, next) => {
      const { webauthnRelatedOrigins } = await findDefaultAccountCenter();
      ctx.body = { origins: webauthnRelatedOrigins };
      ctx.status = 200;

      return next();
    }
  );
}
