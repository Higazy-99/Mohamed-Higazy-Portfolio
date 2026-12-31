import CoverArt from './CoverArt';
const spreads = {
  'stc-inspector': [],
  'fan-id': ['phone-home', 'phone-seats', 'phone-pass'],
  'film-saudi': [],
  'book-fair': ['dashboard'],
  wijha: [],
};

const coverVersion: Partial<Record<keyof typeof spreads, string>> = {
  'stc-inspector': '?v=2',
  'film-saudi': '?v=2',
  wijha: '?v=2',
};

export default function CaseCover({ project }: { project: keyof typeof spreads }) {
  const images = spreads[project];
  return <div className="cs-cover" data-spread={project}>
    <CoverArt src={`/case/${project}/cover.webp${coverVersion[project] ?? ''}`} priority/>
    {images.length > 0 && <div className="spread-screens" aria-hidden="true">
      {images.map(file => <img key={file} src={`/case/${project}/${file}.webp${file === 'phone-home' ? '?v=2' : ''}`} alt=""/>)}
    </div>}
  </div>;
}
