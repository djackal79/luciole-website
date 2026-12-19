// Box art: the lid top and a side panel. Place these on the box maker's own
// dieline (wrap-around and corners differ between makers).
import { SPEC, EDITION } from './physical';
import { C, art, doc } from './lib';

export function boxDoc(): string {
  const B = SPEC.bleed, W = SPEC.box.w + 2 * B, H = SPEC.box.h + 2 * B;
  const hero = art('key/home-hero');
  const mono = art('key/fh-monogram');
  const parade = [1, 2, 3, 4, 5].map((i) => art(`parade/${i}`)).filter(Boolean) as string[];
  return doc({ w: W, h: W, title: 'Box', css: `@page side{size:${W}mm ${H}mm;margin:0} .side{page:side;width:${W}mm;height:${H}mm;position:relative;overflow:hidden;background:${C.ink};color:${C.bone};page-break-after:always}` }, <>
    <div className="page" style={{ background: C.ink, color: C.bone }}>
      {hero && <img src={hero} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(20,22,26,.92), rgba(20,22,26,0) 55%)' }} />
      <div style={{ position: 'absolute', left: `${B + 10}mm`, top: `${B + 10}mm`, right: `${B + 10}mm`, bottom: `${B + 10}mm`, border: `.5mm solid ${C.ember}` }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: `${B + 26}mm`, textAlign: 'center' }}>
        {mono && <img src={mono} style={{ width: '22mm', height: '22mm', borderRadius: '50%', margin: '0 auto 4mm', objectFit: 'cover' }} />}
        <div className="display" style={{ fontSize: '52pt', lineHeight: 1 }}>{EDITION.title}</div>
        <div className="serif" style={{ fontStyle: 'italic', fontSize: '20pt', color: C.emberSoft, marginTop: '2mm' }}>{EDITION.subtitle}</div>
        <div className="eyebrow" style={{ fontSize: '8pt', marginTop: '5mm' }}>{EDITION.players} houses · {EDITION.minutes} min · {EDITION.age}</div>
      </div>
    </div>
    <div className="side" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: `0 ${B + 12}mm` }}>
      <div style={{ display: 'flex', gap: '3mm', height: '100%', alignItems: 'flex-end' }}>
        {parade.map((p, i) => <img key={i} src={p} style={{ height: `${H - 10}mm`, opacity: 0.9 }} />)}
      </div>
      <div style={{ textAlign: 'right' }}>
        <div className="display" style={{ fontSize: '26pt' }}>{EDITION.title}</div>
        <div className="eyebrow" style={{ fontSize: '7pt', color: C.ember, marginTop: '2mm' }}>{EDITION.players} houses · {EDITION.minutes} min · {EDITION.age}</div>
      </div>
    </div>
  </>);
}
