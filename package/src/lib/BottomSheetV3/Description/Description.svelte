<script lang="ts">
	import { getSheetContext } from '../context.js';
	import { mergeProps } from '#lib/utils/merge-props.js';
	import { withRef } from '#lib/utils/ref-attachment.js';
	import type { DescriptionPropsWithChild } from '../types.js';

	let { children, child, ref, ...rest }: DescriptionPropsWithChild = $props();

	const sheetContext = getSheetContext();

	const mergedProps = $derived(
		mergeProps(
			{
				id: sheetContext.descriptionId,
				'data-bottomsheet-description': ''
			},
			rest,
			withRef((el) => {
				ref = el as HTMLParagraphElement;
			})
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps })}
{:else}
	<p {...mergedProps}>
		{@render children?.()}
	</p>
{/if}
