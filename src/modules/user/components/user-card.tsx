import { Avatar, AvatarFallback, AvatarImage, Card } from "@heroui/react";

import type { User } from "../types";

export const UserCard = ({ user }: { user: User }) => {
  return (
    <Card className="overflow-hidden">
      <div className="h-16 bg-linear-to-r from-accent to-violet-400" />
      <div className="px-6 pb-6">
        <Avatar className="-mt-8 h-16 w-16 ring-4 ring-white">
          <AvatarImage src={user.image} alt={`${user.firstName} ${user.lastName}`} />
          <AvatarFallback>
            {user.firstName.charAt(0)}
            {user.lastName.charAt(0)}
          </AvatarFallback>
        </Avatar>
        <h2 className="mt-3 text-lg font-semibold text-zinc-900">
          {user.firstName} {user.lastName}
        </h2>
        <p className="text-sm text-zinc-500">@{user.username}</p>
        <p className="text-sm text-zinc-500">{user.email}</p>
        {user.company ? (
          <p className="mt-3 border-t border-zinc-100 pt-3 text-sm text-zinc-600">
            {user.company.title} · {user.company.name}
          </p>
        ) : null}
      </div>
    </Card>
  );
};
