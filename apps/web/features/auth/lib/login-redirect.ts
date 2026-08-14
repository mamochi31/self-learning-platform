const LOGIN_PATH = "/login";
const FROM_QUERY_NAME = "from";
const HOME_PATH = "/";
const ARTICLE_NEW_PATH = "/articles/new";
const ARTICLE_EDIT_PATH_PATTERN = /^\/articles\/[^/]+\/edit$/;

export function buildLoginHref(currentPathname: string): string {
  return `${LOGIN_PATH}?${FROM_QUERY_NAME}=${encodeURIComponent(currentPathname)}`;
}

function isAllowedReturnPath(path: string): boolean {
  if (path === ARTICLE_NEW_PATH) {
    return true;
  }
  return ARTICLE_EDIT_PATH_PATTERN.test(path);
}

export function resolvePostLoginPath(fromQuery: string | null): string {
  if (fromQuery === null || fromQuery === "") {
    return HOME_PATH;
  }
  if (!isAllowedReturnPath(fromQuery)) {
    return HOME_PATH;
  }
  return fromQuery;
}
