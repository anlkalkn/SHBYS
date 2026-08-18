namespace Shbys.HIMS.Application.Common.Models;

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, long Total)
{
    public int TotalPages => PageSize <= 0 ? 0 : (int)Math.Ceiling(Total / (double)PageSize);
    public static PagedResult<T> Empty(int page, int pageSize) => new(Array.Empty<T>(), page, pageSize, 0);
}

/// <summary>Stable, language-neutral error codes the frontend localizes.</summary>
public static class ErrorCodes
{
    public const string PatientMrnDuplicate = "patient.mrn.duplicate";
    public const string PatientNotFound     = "patient.notFound";
    public const string ValidationFailed    = "validation.failed";
    public const string AuthInvalid         = "auth.invalidCredentials";
    public const string AuthLocked          = "auth.accountLocked";
    public const string Forbidden           = "auth.forbidden";
}
