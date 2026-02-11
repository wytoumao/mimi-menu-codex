import './globals.css';

export const metadata = {
  title: '咪咪家庭菜单',
  description: '咪咪家庭菜单 H5 点单页'
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
