// --- EXPORT DEFAULT ---
export { default as SectionHeader } from "./ui/SectionHeader";
export { default as TabSwitch } from "./ui/TabSwitch";
export { default as SearchBar } from "./ui/SearchBar";
export { default as PageHeader } from "./ui/PageHeader";
export { default as PhoneRequestModal } from "./modals/PhoneRequestModal";
export { default as PhoneRequestModal2 } from "./modals/PhoneRequestModal2";
export { default as ZaloLinkModal } from "./modals/ZaloLinkModal";
export { default as FilterSection } from "./ui/FilterSection";
export { default as Loading } from "./ui/Loading";
export { default as TabBar } from "./ui/TabBar";
export { default as DictionaryModal } from "./modals/DictionaryModal";
export { default as QuestionCard } from "./quiz/QuestionCard";
export { default as AnswerOptions } from "./quiz/AnswerOptions";
export { default as Explanation } from "./quiz/Exaplanation";
export { default as CustomModal } from "./modals/Modal";
export { default as PracticeQuizView } from "./quiz/PracticeQuizView";
export { default as DesignedBy } from "./ui/DesignedBy";
export { default as ZoomableImage } from "./ui/ZoomableImage";
export { default as SmoothImageViewer } from "./ui/SmoothImageViewer";
export { default as CustomButton } from "./ui/CustomButton";
// --- EXPORT NAMED & WILD-CARD ---
export { ChatbotToggle } from "./chatbot/ChatbotToggle";
export { ChatMessageItem } from "./chatbot/ChatMessageItem";
export { ChatbotPanel } from "./chatbot/ChatbotPanel";
export { AskAIButton } from "./chatbot/AskAIButton";
export { QuestionReviewSheet } from "./quiz/QuestionReviewSheet";
export { NavigateActions } from "./quiz/NavigateActions";
export { QuizQuestionSlide } from "./quiz/QuizQuestionSlide";
export { UserRankInfo, getTierColor } from "./ui/UserRankInfo";
export * from "./ui/ScrollTopFAB";
export * from "./modals/useDevModal";
export * from "./ui/AdBanner";

// --- EXPORT TYPE ---
export type { Tab } from "./ui/TabSwitch";
export type {
  AnswerOptionItem,
  AnswerOptionsProps,
} from "./quiz/AnswerOptions";
export type { CustomModalProps, ModalAction } from "./modals/Modal";
