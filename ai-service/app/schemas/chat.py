from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


ChatStatus = Literal["SUCCESS", "OUT_OF_CONTEXT", "SERVICE_UNAVAILABLE", "ERROR"]


class ChatBaseModel(BaseModel):
    model_config = ConfigDict(extra="ignore")


class TopSellingItem(ChatBaseModel):
    name: str
    qty: int = 0
    revenue: float = 0.0


class LowStockItem(ChatBaseModel):
    name: str
    current_stock: int = 0
    min_threshold: int = 0


class MonthlyHistoryItem(ChatBaseModel):
    month: str
    monthly_revenue: float = 0.0
    monthly_expenses: float = 0.0
    net_difference: float = 0.0
    transaction_count: int = 0
    top_selling_items: list[TopSellingItem] = Field(default_factory=list)


def _is_valid_month_key(value: str) -> bool:
    if len(value) != 7 or value[4] != "-":
        return False
    year, month = value[:4], value[5:]
    if not year.isdigit() or not month.isdigit():
        return False
    return int(year) > 0 and 1 <= int(month) <= 12


class ChatContextSummary(ChatBaseModel):
    current_month: str = ""
    period_status: Literal["IN_PROGRESS", "COMPLETED"] | None = None
    history_in_progress_month: str | None = None
    period_source: Literal["explicit", "relative", "sticky", "default"] | None = None
    period_assumed: bool = False
    period_months: list[str] = Field(default_factory=list)
    period_mode: Literal["single", "range", "compare"] | None = None
    monthly_revenue: float = 0.0
    monthly_expenses: float = 0.0
    net_difference: float = 0.0
    transaction_count: int = 0
    top_selling_items: list[TopSellingItem] = Field(default_factory=list)
    low_stock_items: list[LowStockItem] = Field(default_factory=list)
    monthly_history: list[MonthlyHistoryItem] = Field(default_factory=list)

    @field_validator("history_in_progress_month", mode="before")
    @classmethod
    def _normalize_history_in_progress_month(cls, value: object) -> str | None:
        if not isinstance(value, str):
            return None
        normalized = value.strip()
        return normalized if _is_valid_month_key(normalized) else None

    @field_validator("period_months")
    @classmethod
    def _normalize_period_months(cls, items: list[str]) -> list[str]:
        valid_items = sorted(
            {
                item.strip()
                for item in items
                if isinstance(item, str) and _is_valid_month_key(item.strip())
            }
        )
        return valid_items[-12:]

    @field_validator("monthly_history")
    @classmethod
    def _normalize_monthly_history(
        cls, items: list[MonthlyHistoryItem]
    ) -> list[MonthlyHistoryItem]:
        valid_items = [
            item for item in items if _is_valid_month_key(item.month)
        ]
        valid_items.sort(key=lambda item: item.month)
        normalized = [
            item.model_copy(
                update={"top_selling_items": item.top_selling_items[:3]}
            )
            for item in valid_items
        ]
        return normalized[-12:]


class ChatRequest(ChatBaseModel):
    question: str = Field(..., min_length=1, max_length=1000)
    context_summary: ChatContextSummary = Field(default_factory=ChatContextSummary)

    @field_validator("question", mode="before")
    @classmethod
    def _strip_question(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class ChatResponse(ChatBaseModel):
    status: ChatStatus
    answer: str
    referenced_metrics: list[str] | None = None
    error_code: str | None = None


class GeminiChatOutput(ChatBaseModel):
    status: Literal["SUCCESS", "OUT_OF_CONTEXT"]
    answer: str
    referenced_metrics: list[str] = Field(default_factory=list)
