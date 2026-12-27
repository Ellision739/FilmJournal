using System.Net;
using System.Net.Http;
using System.Text.RegularExpressions;

namespace FilmJournal;

static class Sources
{
    static readonly HttpClient Http=new(new HttpClientHandler { AutomaticDecompression=DecompressionMethods.All,AllowAutoRedirect=false }) {
        Timeout=TimeSpan.FromSeconds(9),MaxResponseContentBufferSize=8_000_000
    };

    static readonly SemaphoreSlim Slots=new(4);
    static DateTime retryAt;
    public static async Task<string> Tmdb(string path,string key)
    {
        if(path.Length>4096 || !Regex.IsMatch(path,@"^(?:(?:movie|tv)/\d+(?:/recommendations)?|search/(?:movie|tv|multi)|discover/(?:movie|tv)|find/tt\d+)(?:\?[^#\s]+)?$"))
            throw new InvalidOperationException();
        await Slots.WaitAsync();
        try{
            if(DateTime.UtcNow<retryAt)throw new Exception(Program.TextFor("TMDB просит подождать. Повтори запрос через минуту.","TMDB asked us to wait. Try again in a minute."));
            bool legacy=Regex.IsMatch(key,"^[a-fA-F0-9]{32}$");
            var url="https://api.themoviedb.org/3/"+path+(legacy?(path.Contains('?')?"&":"?")+"api_key="+key:"");
            using var request=new HttpRequestMessage(HttpMethod.Get,url);
            if(!legacy)request.Headers.Authorization=new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer",key);
            using var response=await Http.SendAsync(request);
            if((int)response.StatusCode is 401 or 403)throw new Exception(Program.TextFor("TMDB отклонил токен. Проверь API Read Access Token в настройках.","TMDB rejected the token. Check your API Read Access Token in Settings."));
            if((int)response.StatusCode==429){
                retryAt=DateTime.UtcNow.AddSeconds(Math.Clamp(response.Headers.RetryAfter?.Delta?.TotalSeconds??30,1,300));
                throw new Exception(Program.TextFor("Слишком много запросов к TMDB. Попробуй позже.","Too many requests to TMDB. Try again later."));
            }
            if(!response.IsSuccessStatusCode)throw new Exception(Program.TextFor("TMDB вернул ошибку ","TMDB returned error ")+(int)response.StatusCode+".");
            return await response.Content.ReadAsStringAsync();
        }catch(Exception e) when(e is HttpRequestException or TaskCanceledException){
            throw new Exception(Program.TextFor("Нет связи с TMDB. Проверь доступ к api.themoviedb.org.","Cannot reach TMDB. Check access to api.themoviedb.org."));
        }finally{Slots.Release();}
    }

    public static async Task<string> Read(string url)
    {
        Uri u=new(url);
        if(u.Scheme!="https" || !u.IsDefaultPort || u.Host is not ("api.imdbapi.dev" or "ru.wikipedia.org" or "api.tvmaze.com" or "itunes.apple.com" or "api.jikan.moe" or "www.wikidata.org"))
            throw new InvalidOperationException();
        using var req=new HttpRequestMessage(HttpMethod.Get,u);
        req.Headers.UserAgent.ParseAdd("FilmJournal/1.4");
        using var response=await Http.SendAsync(req);
        // TVmaze redirects IMDb lookups to /shows/{id}. Only extract the ID.
        if (u.Host=="api.tvmaze.com" && u.AbsolutePath=="/lookup/shows" &&
            (int)response.StatusCode is >=300 and <400 && response.Headers.Location is {} redirect)
        {
            var target=new Uri(u,redirect);
            if (target.Host==u.Host && Regex.Match(target.AbsolutePath,@"^/shows/(\d+)(?:/|$)") is {Success:true} match)
                return System.Text.Json.JsonSerializer.Serialize(new { id=match.Groups[1].Value });
        }
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadAsStringAsync();
    }
    public static async Task<string> Image(string url)
    {
        var u=new Uri(url);
        if(u.Scheme!="https" || !u.IsDefaultPort || !(u.Host is "avatars.mds.yandex.net" or "st.kp.yandex.net" or "image.openmoviedb.com" or "image.tmdb.org" or "m.media-amazon.com" or "cdn.myanimelist.net" or "images.metahub.space" or "upload.wikimedia.org" or "static.tvmaze.com" || u.Host.EndsWith(".svc.cdn.yandex.net",StringComparison.Ordinal) || u.Host.EndsWith(".mzstatic.com",StringComparison.Ordinal)))
            throw new InvalidOperationException();
        using var response=await Http.GetAsync(u);
        response.EnsureSuccessStatusCode();
        var mime=response.Content.Headers.ContentType?.MediaType;
        if(mime is not ("image/jpeg" or "image/png" or "image/webp")) throw new Exception(Program.TextFor("Формат обложки не поддерживается","Unsupported cover format"));
        return "data:"+mime+";base64,"+Convert.ToBase64String(await response.Content.ReadAsByteArrayAsync());
    }
}
