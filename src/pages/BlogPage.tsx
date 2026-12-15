
import { useEffect, useState } from "react";
import { PageHeading } from "../components/PageHeading";
import { posts } from "../data";

export function BlogPage() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const selected = posts.find((post) => post.id === hash.slice(1));

  return (
    <div className="wrap page-wrap blog-page">
      <PageHeading eyebrow="EMBER / JOURNAL" title="个人博客" description="记录研究、工程实践和学习过程中的想法。" />
      {selected ? (
        <article className="blog-article">
          <a className="text-link" href="blog.html">← 返回文章列表</a>
          <div className="blog-article__meta">{selected.date} / EMBER JOURNAL</div>
          <h1>{selected.title}</h1>
          {selected.article
            ? <div className="essay-content" dangerouslySetInnerHTML={{ __html: selected.article }} />
            : (selected.body || []).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </article>
      ) : (
        <div className="blog-list">
          {posts.map((post, index) => (
            <a className="blog-row" href={"blog.html#" + post.id} key={post.id}>
              <small>0{index + 1} / {post.date}</small>
              <strong>{post.title}</strong>
              <span>↗</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
