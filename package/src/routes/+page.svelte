<script lang="ts">
	import * as BottomSheet from '#lib';
	import { onMount } from 'svelte';

	let isInnerOpen = $state(false);

	let text = $state('');

	onMount(() => {
		setTimeout(() => {
			text =
				"It is a long established fact that a reader will be distracted by the readable content of a page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less normal distribution of letters, as opposed to using 'Content here, content here', making it look like readable English. Many desktop publishing packages and web page editors now use Lorem Ipsum as their default model text, and a search for 'lorem ipsum' will uncover many web sites still in their infancy. Various versions have evolved over the years, sometimes by accident, sometimes on purpose (injected humour and the like).";
		}, 4000);
	});
</script>

<p>Testing-Lab</p>
<div style="background-color: red; height: 10000px">
	<BottomSheet.Root>
		<BottomSheet.Trigger>Open location</BottomSheet.Trigger>

		<BottomSheet.Sheet>
			<BottomSheet.Handle />
			<BottomSheet.Content>
				<BottomSheet.Title tag="h6" style="color: blue;">hi</BottomSheet.Title>
				<BottomSheet.Description
					>Lorem ipsum dolor sit amet consectetur adipisicing elit. Culpa autem saepe optio. Vitae
					optio ipsa perspiciatis rerum, repudiandae, deserunt quos quis nobis consequatur tempore
					dicta asperiores maiores quibusdam ad officiis.</BottomSheet.Description
				>
			</BottomSheet.Content>
		</BottomSheet.Sheet>
	</BottomSheet.Root>
	<button onclick={() => (isInnerOpen = !isInnerOpen)}>click</button>
	<BottomSheet.Root
		position="bottom"
		fitContent
		onopenfinish={() => console.log('Open')}
		onclosefinish={() => console.log('close')}
	>
		<BottomSheet.Trigger>OPEN</BottomSheet.Trigger>

		<BottomSheet.Sheet style=" left: 8px; right: 8px;">
			<BottomSheet.Handle style=" height: 30px; width: 100%; background-color: green;"
				>123</BottomSheet.Handle
			>
			<BottomSheet.Content style="background-color: white;  width: 100%;   ">
				<p>hi</p>
				{text}

				<button onclick={() => (isInnerOpen = !isInnerOpen)}>click</button>
			</BottomSheet.Content>
		</BottomSheet.Sheet>
	</BottomSheet.Root>
	<BottomSheet.Root
		disableBackgroundInteraction={false}
		maxHeight={0.5}
		bind:isSheetOpen={isInnerOpen}
		position="left"
		sheetSideOffset={8}
	>
		<BottomSheet.Trigger>OPEN2</BottomSheet.Trigger>
		<BottomSheet.Sheet style=" top: 8px; bottom: 8px;  ">
			<BottomSheet.Content
				style="background-color:bisque;  height: 100%;  bottom: 8px; display: flex;  flex-direction: column; align-items: center; justify-content: center; "
			>
				<p>inner</p>
			</BottomSheet.Content>
			<BottomSheet.Handle style=" height: 100%; width: 30px; background-color: green;"
				>123</BottomSheet.Handle
			>
		</BottomSheet.Sheet>
	</BottomSheet.Root>
</div>
