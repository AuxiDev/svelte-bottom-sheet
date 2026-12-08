<script lang="ts">
	import type { BottomSheetProps } from './types.ts';
	import { registerOpenSheet, setSheetContext } from './context.js';
	import { innerWidth } from 'svelte/reactivity/window';
	import { measurementToPx } from '#lib/utils/other.js';
	import { unregisterOpenSheet } from '#lib/BottomSheetV3/context.js';
	import { tick, untrack } from 'svelte';

	let {
		children,
		isSheetOpen = $bindable(false),
		maxHeight = 0.9,
		position = 'bottom',
		disableClosing = false,
		closeThreshold = 0.8,
		autoCloseThreshold = 0,
		snapPoints = [1],
		maxDragPoint = -0.1,
		fitContent = false,
		startingSnapPoint,
		disableBackgroundInteraction = true,
		disableClickOutside = false,
		disableFocusTrap = false,
		disableEscape = false,
		disableRubberband = false,
		disableDragging = false,
		sheetSideOffset = 0,
		animateFitContentHeight = true,
		sheetAnimation = {
			durationInMs: 500,
			easing: 'cubic-bezier(0.30, 0.94, 0.6, 1)'
		},
		overlayAnimation = {
			durationInMs: 500,
			easing: 'cubic-bezier(0.30, 0.94, 0.6, 1)'
		},
		onlyTopSheetInteractive = true,
		onopen,
		onclose,
		onsheetdrag,
		onsheetdragstart,
		onsheetdragend,
		onsnap,
		onopenfinish,
		onclosefinish
	}: BottomSheetProps = $props();

	// Internally, the sheet stays longer open to play transition than the outer state
	let isSheetOpenInternal = $state(false);
	let sheetOffsetInPx = $state(0);
	let contentElement: HTMLDivElement | null = $state(null);
	let sheetElement: HTMLDivElement | null = $state(null);

	let openAnimationFrame = 0;
	let sheetId = `bottomsheet-${Math.random().toString(36).substring(2, 9)}`;
	const titleId = `${sheetId}-title`;
	const descriptionId = `${sheetId}-description`;

	let viewportHeight = $state(0);

	const updateHeight = () => {
		viewportHeight = window.visualViewport?.height ?? window.innerHeight;
	};

	$effect(() => {
		window.visualViewport?.addEventListener('resize', updateHeight);
		window.visualViewport?.addEventListener('scroll', updateHeight);
		updateHeight();

		return () => {
			window.visualViewport?.removeEventListener('resize', updateHeight);
			window.visualViewport?.removeEventListener('scroll', updateHeight);
		};
	});

	// Observer for height of shheet when fit-content is active
	$effect(() => {
		const element = sheetElement;
		if (!fitContent || !element) return;

		const isSide = position === 'left' || position === 'right';
		const dimension = isSide ? 'width' : 'height';

		let previousSize: number | undefined;
		let animation: Animation | undefined;

		// We observe the size of the sheet
		// The maxHeight of the sheet is set to none when fitContent is active, so we get updates
		// when the content changes
		const observer = new ResizeObserver(() => {
			if (animation?.playState === 'running') return;
			// Get the previous sheet size
			const from = previousSize;
			// Get the new sheet size
			const to = isSide ? element.offsetWidth : element.offsetHeight;
			previousSize = to;
			maxHeightInPx = to;
			if (from === undefined || from === to) return;
			if (!animateFitContentHeight) return;

			const { durationInMs, easing } = sheetAnimation;
			// Animate the height
			animation = element.animate(
				{ [dimension]: [`${from}px`, `${to}px`] },
				{ duration: durationInMs, easing }
			);
		});

		observer.observe(element, { box: 'border-box' });

		return () => {
			observer.disconnect();
			animation?.cancel();
		};
	});

	let maxHeightInPx = $derived.by(() => {
		const isSidePosition = position === 'left' || position === 'right';

		const heightLimit = viewportHeight;
		// When fitViewport is on, limit the sheets height to the max viewport height. If it needs to fit above it, it will also get scrollable.
		// Will be alter overriden by the real sheets height.
		// In Shet.svelte for the maxHeight viewPortHeight i used. This is then just for calculating offset for animation
		if (fitContent) {
			return heightLimit;
		} else if (maxHeight > 1) {
			return Math.min(maxHeight, heightLimit);
		} else {
			const currentWidth = innerWidth.current ?? 0;
			const dimension = isSidePosition ? currentWidth : viewportHeight;

			return dimension * maxHeight;
		}
	});

	// If we got a starting snappoint and it's included, use it, else throw it away and start at top
	const startHeightInPx = $derived(
		startingSnapPoint && snapPoints.includes(startingSnapPoint)
			? measurementToPx(startingSnapPoint, maxHeightInPx)
			: maxHeightInPx
	);

	// Conversions of the [0..1, px] number format to coordinates relative to maxHeight
	const convertedCloseTreshold = $derived(measurementToPx(closeThreshold, maxHeightInPx));
	const convertedAutoCloseTreshold = $derived(measurementToPx(autoCloseThreshold, maxHeightInPx));
	const convertedMaxDragPoint = $derived(measurementToPx(maxDragPoint, maxHeightInPx));
	const convertedSnappoints = $derived(
		snapPoints.map((point) => measurementToPx(point, maxHeightInPx))
	);

	$effect(() => {
		const shouldOpen = isSheetOpen;

		untrack(() => {
			if (shouldOpen) {
				onopen?.();
				openSheet();
			} else if (isSheetOpenInternal) {
				onclose?.();
				closeSheet();
			}
		});
	});

	const openSheet = async () => {
		cancelAnimationFrame(openAnimationFrame);

		// Stop having a open spam having effect
		if (isSheetOpenInternal) {
			return;
		}

		// Set offset for all sheets to the maxHeight in px
		sheetOffsetInPx = maxHeightInPx + sheetSideOffset;

		isSheetOpenInternal = true;
		registerOpenSheet(sheetId);
		await tick();

		const element = sheetElement;
		if (!isSheetOpen || !element) return;

		// Calculate the start-offset based on the sheetsHeight for fitContent
		if (fitContent) {
			const isSide = position === 'left' || position === 'right';
			const size = isSide ? element.offsetWidth : element.offsetHeight;

			// Jump to just off-screen without a transition
			const sign = position === 'top' || position === 'left' ? -1 : 1;
			const transition = element.style.transition;

			// The sheet is currently far more down and changing the offset would animate it.
			// So we break it, set it to the right position so it can start animating from the right position
			element.style.transition = 'none';
			element.style.transform = `translate${isSide ? 'X' : 'Y'}(${sign * size}px)`;
			// Forces browser to recalculate layout
			element.getBoundingClientRect();
			element.style.transition = transition;
			maxHeightInPx = size;
		}

		sheetOffsetInPx = maxHeightInPx + sheetSideOffset;

		openAnimationFrame = requestAnimationFrame(() => {
			sheetOffsetInPx = maxHeightInPx - startHeightInPx;
		});
	};

	const closeSheet = () => {
		cancelAnimationFrame(openAnimationFrame);
		openAnimationFrame = 0;

		sheetOffsetInPx = maxHeightInPx + sheetSideOffset;
	};

	setSheetContext({
		get position() {
			return position;
		},
		get maxHeightInPx() {
			return maxHeightInPx;
		},
		get isSheetOpenInternal() {
			return isSheetOpenInternal;
		},
		get sheetOffsetInPx() {
			return sheetOffsetInPx;
		},
		get closeThreshold() {
			return convertedCloseTreshold;
		},
		get viewportHeight() {
			return viewportHeight;
		},
		get isClosingDisabled() {
			return disableClosing;
		},
		get autoCloseThreshold() {
			return convertedAutoCloseTreshold;
		},
		get maxDragPoint() {
			return convertedMaxDragPoint;
		},
		get snapPoints() {
			return convertedSnappoints;
		},
		get fitContent() {
			return fitContent;
		},
		get isFocusTrappedDisabled() {
			return disableFocusTrap;
		},
		get isBackgroundInteractionDisabled() {
			return disableBackgroundInteraction;
		},
		get isClickOutsideClosingDisabled() {
			return disableClickOutside;
		},
		get isEscapeClosingDisabled() {
			return disableEscape;
		},
		get isRubberbandDisabled() {
			return disableRubberband;
		},
		get isDraggingDisabled() {
			return disableDragging;
		},
		get contentElement() {
			return contentElement;
		},
		get sheetAnimation() {
			return sheetAnimation;
		},
		get overlayAnimation() {
			return overlayAnimation;
		},
		get sheetId() {
			return sheetId;
		},
		get shouldOnlyTopSheetInteractive() {
			return onlyTopSheetInteractive;
		},
		get sheetSideOffsetInPx() {
			return sheetSideOffset;
		},
		get sheetElement() {
			return sheetElement;
		},
		titleId,
		descriptionId,
		setSheetElement: (newElement: HTMLDivElement | null) => (sheetElement = newElement),
		setContentElement: (newElement: HTMLDivElement | null) => (contentElement = newElement),
		setSheetOffset: (offsetInPx) => (sheetOffsetInPx = offsetInPx),
		closeSheet: () => (isSheetOpen = false),
		// Function being called after transition has finished to change internal state
		finalCloseSheet: () => {
			isSheetOpenInternal = false;
			unregisterOpenSheet(sheetId);
			onclosefinish?.();
		},
		toggleSheet: () => {
			isSheetOpen = !isSheetOpen;
		},
		onSnap: (point: number) => {
			onsnap?.(point);
		},
		onSheetDrag: () => {
			onsheetdrag?.();
		},
		onSheetDragStart: () => {
			onsheetdragstart?.();
		},
		onSheetDragEnd: () => {
			onsheetdragend?.();
		},
		onOpenFinish: () => {
			onopenfinish?.();
		}
	});
</script>

{@render children()}
