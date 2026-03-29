import React from "react";
import { Page, Box, Text } from "zmp-ui";
import { useParams, useNavigate } from "react-router-dom";
import { mockCourses } from "@/mock/data";
import { mockCourseContents } from "@/mock/courseContents";
import {
  CourseContent,
  CourseSection,
  SubSection,
  ContentBlock,
} from "@/types/CourseContent";
import { designSystem } from "@/constants/designSystem";
import PageHeader from "@/components/common/PageHeader";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";

// Render a single content block
const RenderBlock: React.FC<{ block: ContentBlock }> = ({ block }) => {
  if (block.type === "paragraph") {
    return (
      <Text
        className="text-sm leading-relaxed mb-3"
        style={{ color: designSystem.colors.text.secondary }}
      >
        {block.text}
      </Text>
    );
  }

  if (block.type === "list" && block.items) {
    return (
      <ul className="mb-3 space-y-1.5 pl-2">
        {block.items.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            <span
              className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: designSystem.colors.brand.blue }}
            />
            <Text
              className="text-sm leading-relaxed"
              style={{ color: designSystem.colors.text.secondary }}
            >
              {item}
            </Text>
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "note") {
    return (
      <Box
        className="px-3 py-2 rounded-lg mb-3"
        style={{
          backgroundColor: designSystem.colors.brand.info.blue.bg,
          borderLeft: `3px solid ${designSystem.colors.brand.info.blue.icon}`,
        }}
      >
        <Text
          className="text-xs italic"
          style={{ color: designSystem.colors.brand.info.blue.icon }}
        >
          {block.text}
        </Text>
      </Box>
    );
  }

  if (block.type === "image" && block.url) {
    return (
      <Box className="mb-4 rounded-xl overflow-hidden"                                                                    >
        <img
          src={block.url}
          alt={block.caption || "Hình minh họa"}
          className="w-full object-contain"
          style={{
            backgroundColor: designSystem.colors.background.secondary,
            maxHeight: "220px",
          }}
        />
        {block.caption && (
          <Box
            className="px-3 py-2"
            // style={{ backgroundColor: designSystem.colors.background.secondary }}
          >
            <Text
              className="text-xs text-center italic"
              style={{ color: designSystem.colors.text.muted }}
            >
              {block.caption}
            </Text>
          </Box>
        )}
      </Box>
    );
  }

  return null;
};

// Sub-section row
const SubSectionCard: React.FC<{ sub: SubSection; defaultOpen?: boolean }> = ({
  sub,
  defaultOpen = false,
}) => {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <Box
      className="mb-3 rounded-xl overflow-hidden"
      style={{ border: `1px solid ${designSystem.colors.gray[200]}` }}
    >
      {/* Sub-section header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left active:opacity-70 transition-opacity"
        style={{ backgroundColor: designSystem.colors.background.secondary }}
      >
        <Text
          className="text-sm font-semibold flex-1 pr-2"
          style={{ color: designSystem.colors.brand.primary }}
        >
          {sub.id}. {sub.title}
        </Text>
        {open ? (
          <ChevronUp size={16} color={designSystem.colors.brand.secondary} />
        ) : (
          <ChevronDown size={16} color={designSystem.colors.brand.secondary} />
        )}
      </button>

      {/* Content */}
      {open && (
        <Box
          className="px-4 pt-3 pb-1"
          style={{ backgroundColor: designSystem.colors.background.primary }}
        >
          {sub.content.map((block, i) => (
            <RenderBlock key={i} block={block} />
          ))}
        </Box>
      )}
    </Box>
  );
};

// Main Section
const SectionCard: React.FC<{
  section: CourseSection;
  sectionIndex: number;
}> = ({ section, sectionIndex }) => (
  <Box className="mb-6">
    {/* Section title */}
    <Box
      className="flex items-center gap-2 px-4 py-3 rounded-2xl mb-3"
      style={{ backgroundColor: `${designSystem.colors.brand.blue}10` }}
    >
      <Box
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: designSystem.colors.brand.blue }}
      >
        <Text className="text-xs font-black text-white">{section.id}</Text>
      </Box>
      <Text
        className="text-sm font-bold flex-1 leading-snug"
        style={{ color: designSystem.colors.brand.primary }}
      >
        {section.title}
      </Text>
    </Box>

    {/* Sub-sections */}
    {section.subsections.map((sub, i) => (
      <SubSectionCard
        key={sub.id}
        sub={sub}
        defaultOpen={sectionIndex === 0 && i === 0}
      />
    ))}
  </Box>
);

// Course DetailPage
const CourseDetailPage: React.FC = () => {
  const { courseIndex } = useParams<{ courseIndex: string }>();
  const navigate = useNavigate();
  const idx = parseInt(courseIndex || "0", 10);

  const course = mockCourses[idx];
  const content: CourseContent | undefined = mockCourseContents.find(
    (c) => c.courseIndex === idx,
  );

  if (!course) {
    return (
      <Page>
        <PageHeader
          title="Không tìm thấy"
          showBackIcon
          onBackClick={() => navigate(-1)}
        />
        <Box className="flex-1 flex items-center justify-center">
          <Text>Chuyên đề không tồn tại.</Text>
        </Box>
      </Page>
    );
  }

  return (
    <Page
      className="flex flex-col h-screen"
      style={{ backgroundColor: designSystem.colors.background.secondary }}
    >
      <PageHeader
        title={`Chuyên đề ${idx + 1}`}
        showBackIcon
        onBackClick={() => navigate(-1)}
        backgroundColor={designSystem.colors.background.primary}
        textColor={designSystem.colors.text.primary}
      />

      <Box className="flex-1 overflow-y-auto no-scrollbar pb-10">
        {/* Hero thumbnail */}
        <Box className="relative h-44 overflow-hidden">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.65))",
            }}
          />
          <Box className="absolute bottom-0 left-0 right-0 p-4">
            <Text className="text-white font-bold text-base leading-snug">
              {course.title}
            </Text>
          </Box>
        </Box>

        {/* Content sections */}
        <Box className="px-4 mt-2">
          {content ? (
            <>
              {content.sections.map((section, i) => (
                <SectionCard
                  key={section.id}
                  section={section}
                  sectionIndex={i}
                />
              ))}

              {/* Conclusion */}
              {content.conclusion && (
                <Box
                  className="rounded-2xl p-4 mb-4"
                  style={{
                    backgroundColor: designSystem.colors.background.primary,
                    border: `1px solid ${designSystem.colors.gray[100]}`,
                  }}
                >
                  <Box className="flex items-center gap-2 mb-2">
                    <BookOpen
                      size={16}
                      color={designSystem.colors.brand.blue}
                    />
                    <Text
                      className="text-xs font-black uppercase tracking-wider"
                      style={{ color: designSystem.colors.brand.blue }}
                    >
                      Kết luận chuyên đề
                    </Text>
                  </Box>
                  <Text
                    className="text-sm leading-relaxed"
                    style={{ color: designSystem.colors.text.secondary }}
                  >
                    {content.conclusion}
                  </Text>
                </Box>
              )}
            </>
          ) : (
            /* No content yet — coming soon placeholder */
            <Box className="flex flex-col items-center justify-center py-16 text-center">
              <Box
                className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                style={{ backgroundColor: designSystem.colors.brand.blueLight }}
              >
                <BookOpen size={28} color={designSystem.colors.brand.blue} />
              </Box>
              <Text
                className="font-bold text-base mb-2"
                style={{ color: designSystem.colors.brand.primary }}
              >
                Nội dung đang cập nhật
              </Text>
              <Text
                className="text-sm"
                style={{ color: designSystem.colors.text.muted }}
              >
                Tài liệu chi tiết cho chuyên đề này sẽ sớm được bổ sung.
              </Text>
            </Box>
          )}
        </Box>
      </Box>
    </Page>
  );
};

export default CourseDetailPage;
