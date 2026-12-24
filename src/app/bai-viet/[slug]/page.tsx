import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CustomCursor from "@/components/CustomCursor";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import ConsultationModal from "@/components/ConsultationModal";
import ArticlePageClient from "@/components/ArticlePageClient";
import { getDestinationByIdOrSlug } from "@/lib/queries";
import { readContent } from "@/lib/cms/content";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = (await readContent()).guides.find((a) => a.slug === slug);
  if (!article) {
    return { title: "Không tìm thấy bài viết | Krung Travel" };
  }
  return {
    title: `${article.title} | Krung Travel`,
    description: article.subtitle,
    openGraph: {
      title: article.title,
      description: article.subtitle,
      images: [article.coverUrl],
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = (await readContent()).guides.find((a) => a.slug === slug);
  if (!article) {
    notFound();
  }

  const relatedDest = article.relatedDestinationId
    ? await getDestinationByIdOrSlug(article.relatedDestinationId, false)
    : null;

  const moreArticles = (await readContent()).guides
    .filter((a) => a.id !== article.id)
    .slice(0, 3);

  return (
    <>
      <CustomCursor />
      <Navbar />
      <ArticlePageClient
        article={article}
        relatedDestination={relatedDest}
        moreArticles={moreArticles}
      />
      <SiteFooter />
      <ConsultationModal />
    </>
  );
}
