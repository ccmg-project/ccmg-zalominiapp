import React from "react";
import parse, { DOMNode, Element } from "html-react-parser";
import { designSystem } from "@/constants/designSystem";

interface HtmlContentProps {
  content: string;
}

const HtmlContent: React.FC<HtmlContentProps> = ({ content }) => {
  const options = {
    replace: (domNode: DOMNode) => {
      // Bổ sung style nếu cần thiết dựa vào các thẻ hoặc class
      if (domNode instanceof Element && domNode.attribs) {
        // Có thể custom lại việc render các thẻ h1, h3, p dựa vào class ql-align-justify
      }
    },
  };

  return (
    <div
      className="html-content font-sans leading-relaxed text-sm p-4 bg-white rounded-2xl mb-4 border"
      style={{
        color: designSystem.colors.text.secondary,
        borderColor: designSystem.colors.gray[100],
      }}
    >
      <style>
        {`
          .html-content h1 {
            font-size: 1.25rem;
            font-weight: bold;
            color: ${designSystem.colors.brand.primary};
            margin-top: 1rem;
            margin-bottom: 0.75rem;
            text-align: justify;
          }
          .html-content h3 {
            font-size: 1rem;
            font-weight: 600;
            color: ${designSystem.colors.brand.secondary};
            margin-top: 0.75rem;
            margin-bottom: 0.5rem;
            text-align: justify;
          }
          .html-content p {
            margin-bottom: 0.75rem;
            text-align: justify;
          }
          .html-content strong {
            font-weight: bold;
          }
          .html-content .ql-align-center {
            text-align: center;
          }
          .html-content .ql-align-right {
            text-align: right;
          }
          .html-content .ql-align-justify {
            text-align: justify;
          }
          .html-content img {
            max-width: 100%;
            height: auto;
            border-radius: 8px;
            margin-bottom: 1rem;
          }
        `}
      </style>
      {parse(content, options)}
    </div>
  );
};

export default HtmlContent;
