import { redirect } from "next/navigation";

import { hasSession } from "@/lib/utils/session";

const RootPage = async () => {
  redirect((await hasSession()) ? "/dashboard" : "/login");
};

export default RootPage;
