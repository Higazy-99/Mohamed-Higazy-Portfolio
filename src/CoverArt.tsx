type Props = { src: string; priority?: boolean };

export default function CoverArt({src, priority}: Props) {
  const image = <img src={src} alt="" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}/>;
  if (src !== '/case/wijha/cover.webp') return image;
  return <span className="wijha-art">
    {image}
    <span className="wijha-word" aria-hidden="true"/>
  </span>;
}
