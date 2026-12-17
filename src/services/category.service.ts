import { prisma } from "@/lib/prisma";
import type { CategoryDTO } from "@/types";

export async function listCategories(includeInactive = false): Promise<CategoryDTO[]> {
  const categories = await prisma.category.findMany({
    where: includeInactive ? undefined : { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: {
        select: {
          products: { where: { isVisible: true } },
        },
      },
    },
  });

  return categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    iconName: cat.iconName,
    imageUrl: cat.imageUrl,
    accentColor: cat.accentColor,
    sortOrder: cat.sortOrder,
    isActive: cat.isActive,
    productCount: cat._count.products,
  }));
}
