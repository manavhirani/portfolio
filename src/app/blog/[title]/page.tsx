import "@/styles/github-dark.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import rehypeHighlight from "rehype-highlight";
import { fetchPostByName } from "@/lib/posts";

export const dynamic = "force-dynamic";

const options = {
  mdxOptions: {
    remarkPlugins: [],
    rehypePlugins: [rehypeHighlight],
  },
};

export default async function BlogPost(props: {
  params: Promise<{ title: string }>;
}) {
  const params = await props.params;
  const { title } = params;
  const post = await fetchPostByName(title);

  if (!post) {
    notFound();
  }

  const mdx = await MDXRemote({ source: post.content, options });

  return (
    <>
      <h1>{post.title}</h1>
      <p>
        manav hirani. source on{" "}
        <a
          href={`https://github.com/manavhirani/blog/blob/main/articles/${encodeURIComponent(post.title)}.md`}
          target="_blank"
          rel="noreferrer"
        >
          github
        </a>
        .
      </p>
      <article className="prose">{mdx}</article>
      <p>
        <Link href="/blog">everything i wrote</Link>
      </p>
    </>
  );
}
