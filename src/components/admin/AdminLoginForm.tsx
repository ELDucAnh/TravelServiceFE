import Link from "next/link";

export default function AdminLoginForm() {
  return <Link className="btn-primary" href="/dang-nhap?next=/admin">Đăng nhập để quản trị</Link>;
}
