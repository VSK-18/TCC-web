import Illustration from '../graphics/Illustration';
import { coverKinds } from './coverKinds';

const isUploadedImage = (src) => typeof src === 'string' && !src.startsWith('data:') && src.length > 0;

// Article cover: an uploaded image when the API has one, otherwise a drawing
// matched to the article's topic.
export default function Cover({ blog, className = '', caption = true }) {
  if (isUploadedImage(blog.coverImage)) {
    return <img src={blog.coverImage} alt="" loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  const kind = coverKinds[blog.slug] ?? 'robot';
  return (
    <Illustration
      kind={kind}
      tone="navy"
      aspect="wide"
      caption={caption ? blog.category : undefined}
      className={`h-full w-full ${className}`}
    />
  );
}
