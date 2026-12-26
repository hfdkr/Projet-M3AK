import { useMutation, type MutateOptions, type UseMutationOptions } from "@tanstack/react-query";
import { useCallback, useRef } from "react";

/**
 * useMutation that ignores a second call while the first is running. `isPending` alone is not
 * enough: a double click arrives before the button is redrawn as disabled.
 */
export function useAction<Data, Variables = void>(options: UseMutationOptions<Data, Error, Variables>) {
  const isRunning = useRef(false);
  const mutation = useMutation(options);
  const { mutateAsync } = mutation;
  const mutate = useCallback(
    (variables: Variables, callbacks?: MutateOptions<Data, Error, Variables>) => {
      if (isRunning.current) return;
      isRunning.current = true;
      // The error is kept in mutation.error, where the page shows it.
      mutateAsync(variables, callbacks).catch(() => undefined).finally(() => { isRunning.current = false; });
    },
    [mutateAsync],
  );
  return { ...mutation, mutate };
}
