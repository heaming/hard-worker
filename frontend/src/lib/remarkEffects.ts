import { visit } from "unist-util-visit";

export function remarkEffects() {
    return (tree: any) => {
        visit(tree, "text", (node) => {
            if (typeof node.value !== "string") return;

            node.value = node.value
                // 형광펜
                .replace(
                    /==(.+?)==/g,
                    '<mark class="bg-yellow-200/80 text-gray-900 px-1 rounded-sm">$1</mark>'
                )

                // 빨간 강조
                .replace(
                    /\{red\}(.+?)\{\/red\}/g,
                    '<span class="text-red-500 font-semibold">$1</span>'
                )

                // 시스템 경고 블록
                .replace(
                    /\{warn\}([\s\S]+?)\{\/warn\}/g,
                    `<div class="my-3 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            $1
           </div>`
                );
        });
    };
}
