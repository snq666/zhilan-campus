import https from 'node:https';
import {createWriteStream, mkdirSync} from 'node:fs';

const url = process.argv[2];
const out = process.argv[3];
mkdirSync('_tgz', {recursive: true});
const get = (u, depth = 0) => {
  https.get(u, {rejectUnauthorized: false, family: 4, headers: {'user-agent': 'node'}}, (r) => {
    if ([301, 302, 307, 308].includes(r.statusCode) && depth < 5) {
      r.resume();
      return get(r.headers.location, depth + 1);
    }
    if (r.statusCode !== 200) throw new Error('HTTP ' + r.statusCode + ' ' + u);
    const f = createWriteStream(out);
    r.pipe(f);
    f.on('finish', () => console.log('saved', out));
  }).on('error', (e) => { throw e; });
};
get(url);