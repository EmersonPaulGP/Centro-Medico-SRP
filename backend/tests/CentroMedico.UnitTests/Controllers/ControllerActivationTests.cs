using CentroMedico.Api.Controllers.v1;
using CentroMedico.Application;
using CentroMedico.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace CentroMedico.UnitTests.Controllers;

/// <summary>
/// Pruebas de regresión de inyección de dependencias para asegurar que todos los controladores
/// de la API tengan exactamente un constructor público resoluble sin ambigüedad por ASP.NET Core.
/// </summary>
public class ControllerActivationTests
{
    private static ServiceProvider BuildApiServiceProvider()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:DefaultConnection"] = "Server=unused;Database=CentroMedico_DiTest;Trusted_Connection=False;",
                ["Jwt:Key"] = "TestSecretKeyForJwtAuthenticationTokenGeneration2026!",
                ["Jwt:Issuer"] = "CentroMedicoApi",
                ["Jwt:Audience"] = "CentroMedicoClient"
            })
            .Build();

        var services = new ServiceCollection();
        services.AddSingleton<IConfiguration>(configuration);
        services.AddLogging();
        services.AddApplicationServices();
        services.AddInfrastructureServices(configuration);

        return services.BuildServiceProvider(new ServiceProviderOptions
        {
            ValidateOnBuild = true,
            ValidateScopes = true
        });
    }

    public static IEnumerable<object[]> ObtenerTiposDeControladores()
    {
        var apiAssembly = typeof(PacientesController).Assembly;
        var controllerTypes = apiAssembly.GetTypes()
            .Where(t => !t.IsAbstract && t.IsPublic && typeof(ControllerBase).IsAssignableFrom(t))
            .OrderBy(t => t.FullName);

        foreach (var type in controllerTypes)
        {
            yield return new object[] { type };
        }
    }

    [Theory]
    [MemberData(nameof(ObtenerTiposDeControladores))]
    public void Controller_DebeTenerUnUnicoConstructorYResolverseDesdeDI(Type controllerType)
    {
        using var provider = BuildApiServiceProvider();
        using var scope = provider.CreateScope();

        var publicConstructors = controllerType.GetConstructors();
        Assert.Single(publicConstructors);

        var factory = ActivatorUtilities.CreateFactory(controllerType, Type.EmptyTypes);
        var instance = factory(scope.ServiceProvider, Array.Empty<object>());

        Assert.NotNull(instance);
        Assert.IsType(controllerType, instance);
    }
}
