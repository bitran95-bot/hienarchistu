import type { Project } from '../types';
import { projectPath } from './projectSlug';

export const imageMediaKey = (index: number) => `image-${index + 1}`;
export const pdfMediaKey = (page: number) => `pdf-${page}`;

/** Ảnh và trang PDF trong khung xem; mô hình 3D nằm riêng dưới phần nội dung, không nằm trong khung này. */
export function projectMediaKeys(project: Project, imageCount: number, pdfPageCount: number): string[] {
  return [
    ...Array.from({ length: imageCount }, (_, index) => imageMediaKey(index)),
    ...(project.pdfFileUrl ? Array.from({ length: pdfPageCount }, (_, index) => pdfMediaKey(index + 1)) : []),
  ];
}

export function projectMediaPath(project: Pick<Project, 'name' | 'slug'>, mediaKey: string): string {
  return `${projectPath(project)}?media=${encodeURIComponent(mediaKey)}`;
}
