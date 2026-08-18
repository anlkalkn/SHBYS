using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Shbys.HIMS.Application.Common.Interfaces;
using Shbys.HIMS.Infrastructure.Identity;
using Shbys.HIMS.Infrastructure.MultiTenancy;
using Shbys.HIMS.Infrastructure.Persistence;
using Shbys.HIMS.Infrastructure.Persistence.Dapper;
using Shbys.HIMS.Infrastructure.Persistence.Interceptors;
using Shbys.HIMS.Infrastructure.Persistence.Repositories;
using Shbys.HIMS.Infrastructure.Services;

namespace Shbys.HIMS.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
    {
        // Identity / tenant context (one instance per request, two interfaces).
        services.AddHttpContextAccessor();
        services.AddScoped<CurrentUser>();
        services.AddScoped<ICurrentUser>(sp => sp.GetRequiredService<CurrentUser>());
        services.AddScoped<ITenantProvider>(sp => sp.GetRequiredService<CurrentUser>());

        services.AddSingleton<IDateTime, SystemDateTime>();
        services.AddScoped<AuditSaveChangesInterceptor>();

        services.AddDbContext<AppDbContext>((sp, options) =>
        {
            options.UseSqlServer(config.GetConnectionString("Default"), sql =>
                sql.EnableRetryOnFailure().MigrationsHistoryTable("__EFMigrationsHistory", "dbo"));
            options.AddInterceptors(sp.GetRequiredService<AuditSaveChangesInterceptor>());
        });

        services.AddScoped(typeof(IRepository<>), typeof(EfRepository<>));
        services.AddScoped<IUnitOfWork, UnitOfWork>();
        services.AddScoped<IAppDbContext>(sp => sp.GetRequiredService<AppDbContext>());
        services.AddScoped<IMrnGenerator, MrnGenerator>();

        // Dapper read side.
        services.AddSingleton<ISqlConnectionFactory, SqlConnectionFactory>();
        services.AddScoped<IPatientSearchQueries, PatientSearchQueries>();
        services.AddScoped<IDashboardQueries, DashboardQueries>();

        // Security.
        services.Configure<JwtOptions>(config.GetSection("Jwt"));
        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddScoped<IJwtTokenService, JwtTokenService>();

        return services;
    }
}
