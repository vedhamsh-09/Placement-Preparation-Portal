import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

const mutationWindowMs = 60_000;
const maxMutationsPerWindow = 60;
const mutationTimes = new Map<number, number[]>();
let lastMutationSweep = 0;

const limitMutations = t.middleware(async ({ ctx, type, next }) => {
  if (type === "mutation" && ctx.user) {
    const now = Date.now();
    const recent = (mutationTimes.get(ctx.user.id) ?? []).filter((time) => now - time < mutationWindowMs);
    if (recent.length >= maxMutationsPerWindow) {
      throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "You are saving changes too quickly. Please wait a minute and try again." });
    }
    recent.push(now);
    mutationTimes.set(ctx.user.id, recent);
    if (now - lastMutationSweep > mutationWindowMs * 5) {
      for (const [userId, times] of mutationTimes) {
        const active = times.filter((time) => now - time < mutationWindowMs);
        if (active.length) mutationTimes.set(userId, active);
        else mutationTimes.delete(userId);
      }
      lastMutationSweep = now;
    }
  }
  return next();
});

export const protectedProcedure = t.procedure.use(requireUser).use(limitMutations);

export const adminProcedure = t.procedure.use(requireUser).use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
).use(limitMutations);
