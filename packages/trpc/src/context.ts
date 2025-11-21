export type Context = {
  userId?: string | null;
};

export const createContext = async ({
  req,
  res,
}: {
  req: any;
  res: any;
}): Promise<Context> => {
  // for now, anonymous
  return { userId: null };
};
