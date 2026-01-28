import { Header } from "zmp-ui";

interface PageHeaderProps {
  title: string;
  showBackIcon?: boolean;
  className?: string;
  onBackClick?: () => void;
}

const PageHeader = ({
  title,
  showBackIcon = true,
  onBackClick,  
  className,
}: PageHeaderProps) => {
  return (
    <Header
      title={title}
      showBackIcon={showBackIcon}
      onBackClick={onBackClick}
      className={className}
    />
  );
};

export default PageHeader;
