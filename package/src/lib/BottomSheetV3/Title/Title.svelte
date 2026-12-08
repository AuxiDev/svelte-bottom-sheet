<script lang="ts">
	import { getSheetContext } from '../context.js';
	import { mergeProps } from '#lib/utils/merge-props.js';
	import { withRef } from '#lib/utils/ref-attachment.js';
	import type { TitlePropsWithChild } from '../types.js';

	let { children, child, tag = 'h2', ref = $bindable(), ...rest }: TitlePropsWithChild = $props();

	const sheetContext = getSheetContext();

	const mergedProps = $derived(
		mergeProps(
			rest,
			{
				id: sheetContext.titleId,
				'data-bottomsheet-title': ''
			},
			withRef((el) => (ref = el as HTMLHeadingElement))
		)
	);
</script>

{#if child}
	{@render child({ props: mergedProps })}
{:else}
	<svelte:element this={tag} {...mergedProps}>
		{@render children?.()}
	</svelte:element>
{/if}
