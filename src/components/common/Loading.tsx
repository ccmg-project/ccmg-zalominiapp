import { Box, Spinner } from "zmp-ui";

const Loading = () => {
  return (
    <Box className="flex justify-center items-center py-8">
      <Spinner />
    </Box>
  );
};

export default Loading;