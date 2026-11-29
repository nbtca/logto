import { createRequester } from '#src/utils/test-utils.js';

import publicWellKnownRoutes from './public-wellknown.js';

const request = createRequester({ anonymousRoutes: publicWellKnownRoutes });

describe('GET /.well-known/assetlinks.json', () => {
  it('serves the signed NBTCA Android app statement on the auth domain', async () => {
    const response = await request.get('/assetlinks.json').set('Host', 'auth.app.nbtca.space');

    expect(response.status).toBe(200);
    expect(response.type).toBe('application/json');
    expect(response.body).toEqual([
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
    ]);
  });

  it('does not publish the association on the admin domain', async () => {
    const response = await request
      .get('/assetlinks.json')
      .set('Host', 'auth-admin.app.nbtca.space');

    expect(response.status).toBe(404);
  });
});
