'use strict';
var numbers = require('../lib/utils/numbers.js');
var MP4 = require('../lib/mp4/mp4-generator.js');

function check(percent, hi, lo) {
  var b = numbers.panBytes(percent);
  if (!b || b[0] !== hi || b[1] !== lo) throw new Error('pan ' + percent);
}
check(100, 1, 0);
check(-100, 255, 0);
check(0, 0, 0);
check(50, 0, 128);
check(-50, 255, 128);

function audio(id, percent) {
  var t = { id: id, type: 'audio', samplerate: 48000, channelcount: 2, samplesize: 16, audioobjecttype: 2, samplingfrequencyindex: 3 };
  if (percent !== undefined) t.panPercent = percent;
  return t;
}
function signed(b0, b1) {
  var n = (b0 << 8) | b1;
  if (n >= 32768) n -= 65536;
  return n;
}
function pans(tracks) {
  var bytes = MP4.initSegment(tracks);
  var found = [];
  var i;
  for (i = 0; i < bytes.length - 4; i++) {
    if (bytes[i] === 0x73 && bytes[i+1] === 0x6d && bytes[i+2] === 0x68 && bytes[i+3] === 0x64) {
      found.push(String(signed(bytes[i+8], bytes[i+9])));
    }
  }
  return found;
}
function row(name, tracks) {
  var v = pans(tracks);
  process.stdout.write([name, v[0] || '', v[1] || ''].join('\t') + '\n');
}
row('left', [audio(1, -100)]);
row('pair', [audio(1, -100), audio(2)]);
row('right', [audio(1), audio(2, 50)]);
row('zero', [audio(1, 0), audio(2, -50)]);
row('split', [audio(1, 100), audio(2, -100)]);
row('wide', [audio(1, 200), audio(2, -200)]);
row('again', [audio(1)]);
