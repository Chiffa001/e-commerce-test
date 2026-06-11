import { Button } from "@heroui/react";

import { logoutAction } from "../actions";

export const LogoutButton = () => {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="secondary">
        Log out
      </Button>
    </form>
  );
};
