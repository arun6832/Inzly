export interface SelectableProblem {
    id: string;
    title: string;
    description: string;
}

export function requestedProblemId(search: string): string | null {
    return new URLSearchParams(search).get("problemId");
}

export async function includeRequestedProblem(
    search: string,
    current: SelectableProblem[],
    loadById: (id: string) => Promise<SelectableProblem | null>,
): Promise<{ problemId: string | null; problems: SelectableProblem[] }> {
    const problemId = requestedProblemId(search);
    if (!problemId || current.some((problem) => problem.id === problemId)) return { problemId, problems: current };
    const requested = await loadById(problemId);
    return { problemId, problems: requested ? [requested, ...current] : current };
}
