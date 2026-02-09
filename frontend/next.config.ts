import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Docker를 위한 standalone 출력 모드
  output: process.env.NODE_ENV === 'production' ? 'standalone' : undefined,
};

export default nextConfig;
