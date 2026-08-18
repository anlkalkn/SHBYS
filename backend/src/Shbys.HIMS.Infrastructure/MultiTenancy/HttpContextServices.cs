using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Shbys.HIMS.Application.Common.Interfaces;

namespace Shbys.HIMS.Infrastructure.MultiTenancy;

/// <summary>Resolves tenant + identity from the JWT claims on the current HTTP request.</summary>
public sealed class CurrentUser(IHttpContextAccessor accessor) : ICurrentUser, ITenantProvider
{
    private ClaimsPrincipal? Principal => accessor.HttpContext?.User;

    public long? UserId =>
        long.TryParse(Principal?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                      ?? Principal?.FindFirst("sub")?.Value, out var id) ? id : null;

    public string? Username => Principal?.FindFirst("username")?.Value;

    public IReadOnlyCollection<string> Permissions =>
        Principal?.FindAll("perm").Select(c => c.Value).ToArray() ?? Array.Empty<string>();

    public bool HasPermission(string code) => Permissions.Contains(code);

    public long? HospitalId =>
        long.TryParse(Principal?.FindFirst("hospitalId")?.Value, out var h) ? h : null;

    public bool IsSuperAdmin => Principal?.IsInRole("SuperAdmin") ?? false;
}
