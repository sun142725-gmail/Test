declare namespace I18nType {
  type LangType =
    | "zh-CN"
    | "en-US"
    | "vi-VN"
    | "es-MX"
    | "zh-TW"
    | "ja-JP"
    | "ko-KR";

  interface Schema {
    [key: string]: string;
  }

  type GetI18nKey<
    T extends Record<string, unknown>,
    K extends keyof T = keyof T
  > = K extends string ? K : never;

  type I18nKey = GetI18nKey<Schema>;
}
