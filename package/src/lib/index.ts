import Root from './BottomSheetV3/BottomSheet.svelte';
import Sheet from './BottomSheetV3/Sheet/Sheet.svelte';
import Trigger from './BottomSheetV3/Trigger/Trigger.svelte';
import Content from './BottomSheetV3/Content/Content.svelte';
import Handle from './BottomSheetV3/Handle/Handle.svelte';
import Overlay from './BottomSheetV3/Overlay/Overlay.svelte';
import Title from './BottomSheetV3/Title/Title.svelte';
import Description from './BottomSheetV3/Description/Description.svelte';

export { Root, Sheet, Trigger, Content, Handle, Overlay, Title, Description };

export const BottomSheet = Root as typeof Root & {
	Sheet: typeof Sheet;
	Trigger: typeof Trigger;
	Content: typeof Content;
	Handle: typeof Handle;
	Overlay: typeof Overlay;
	Title: typeof Title;
	Description: typeof Description;
};

export type { SheetContextType } from './BottomSheetV3/context.js';
export type {
	AnimationProps,
	BottomSheetProps,
	ContentProps,
	ContentPropsWithChild,
	HandleProps,
	HandlePropsWithChild,
	OverlayProps,
	OverlayPropsWithChild,
	SheetProps,
	SheetPropsWithChild,
	SheetPosition,
	TriggerProps,
	TriggerPropsWithChild,
	TitleProps,
	TitlePropsWithChild,
	DescriptionProps,
	DescriptionPropsWithChild
} from './BottomSheetV3/types.ts';

BottomSheet.Sheet = Sheet;
BottomSheet.Trigger = Trigger;
BottomSheet.Content = Content;
BottomSheet.Handle = Handle;
BottomSheet.Overlay = Overlay;
BottomSheet.Title = Title;
BottomSheet.Description = Description;

export type TypeOfBottomSheet = typeof import('./BottomSheetV3/BottomSheet.svelte').default;
export type TypeOfSheet = typeof import('./BottomSheetV3/Sheet/Sheet.svelte').default;
export type TypeOfContent = typeof import('./BottomSheetV3/Content/Content.svelte').default;
export type TypeOfHandle = typeof import('./BottomSheetV3/Handle/Handle.svelte').default;
export type TypeOfOverlay = typeof import('./BottomSheetV3/Overlay/Overlay.svelte').default;
export type TypeOfTrigger = typeof import('./BottomSheetV3/Trigger/Trigger.svelte').default;
export type TypeOfTitle = typeof import('./BottomSheetV3/Title/Title.svelte').default;
export type TypeOfDescription =
	typeof import('./BottomSheetV3/Description/Description.svelte').default;
