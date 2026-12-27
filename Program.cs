using Microsoft.Data.Sqlite;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;
using Microsoft.Win32;
using System.IO;
using System.Text;
using System.Text.Json;
using System.Security.Cryptography;
using System.Windows;
using System.Windows.Media;
using System.Windows.Controls;
using System.Windows.Shell;
using System.Windows.Media.Imaging;
using System.Text.RegularExpressions;

namespace FilmJournal;

sealed class Program : Window
{
    static bool English;
    static internal string TextFor(string ru,string en)=>English?en:ru;
    Action? refreshLabels;
    static readonly bool Check = Environment.GetCommandLineArgs().Contains("--check");
    static readonly bool Demo = Environment.GetCommandLineArgs().Contains("--demo")
        || Path.GetFileNameWithoutExtension(Environment.ProcessPath!).EndsWith(".Demo", StringComparison.OrdinalIgnoreCase);
    static readonly string Root = Check ? Path.Combine(Path.GetTempPath(), "CJ-"+Guid.NewGuid().ToString("N"))
        : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"CineJournal",Demo?"Demo":"User");
    readonly WebView2 view = new() { DefaultBackgroundColor = System.Drawing.Color.FromArgb(11,17,15) };
    readonly SqliteConnection db = new(new SqliteConnectionStringBuilder { DataSource = Path.Combine(Root,"diary.db"),Pooling=false }.ToString());
    static readonly string KeyFile=Path.Combine(Root,"tmdb-read.dat");
    string? apiKey;
    static readonly string Covers=Path.Combine(Root,"Covers");
    static readonly string Web = Path.Combine(AppContext.BaseDirectory,"web");
    static readonly string? TestDir = Check ? Path.Combine(Environment.CurrentDirectory, "artifacts") : null;
    [STAThread] static int Main()
    {
        using var guard = new Mutex(true, @"Local\CineJournal-" + (Check?"test":Demo?"demo":"main"),out var created);
        if (!created) { MessageBox.Show(Program.TextFor("Этот профиль FilmJournal уже открыт.","This FilmJournal profile is already open.")); return 0; }
        try {
            Directory.CreateDirectory(Covers);
            if(Check) Directory.CreateDirectory(TestDir!);
            SQLitePCL.Batteries_V2.Init();
            return new Application().Run(new Program());
        } catch(Exception e) { Fail(e); return 1; }
    }

    Program()
    {
        bool narrow=Check && Environment.GetCommandLineArgs().Contains("--narrow");
        Width=narrow?975:1440; Height=narrow?696:940; MinWidth=960; MinHeight=640;
        Title="FilmJournal" + (Demo?Program.TextFor("   •   Демо","   •   Demo"):"");
        Background=new SolidColorBrush(Color.FromRgb(11,17,15));
        WindowStartupLocation=WindowStartupLocation.CenterScreen;
        if(!Check) WindowState=WindowState.Maximized;
        else { ShowInTaskbar=false; ShowActivated=false; Left=-4000; Top=0; }
        BuildFrame();
        Loaded += async (_,_) => { try { await Start(); } catch(Exception e) { Fail(e); Close(); } };
        if(!Check) Closing+=BeforeClose;
        Closed += (_,_)=>{ view.Dispose(); db.Dispose(); };
    }
    bool exiting, checkingClose;
    async void BeforeClose(object? sender, System.ComponentModel.CancelEventArgs e)
    {
        if(exiting || view.CoreWebView2 is not { } core) return;
        e.Cancel=true;
        if(checkingClose)return;
        checkingClose=true;
        view.IsEnabled=false;
        try {
            // The UI can have a commit queued behind a previous SQLite write.
            var limit=DateTime.UtcNow.AddSeconds(4);
            while(true){
                var state=await core.ExecuteScriptAsync("typeof closeState==='function'?closeState():0").WaitAsync(TimeSpan.FromSeconds(2));
                if(state=="1" && DateTime.UtcNow<limit){await Task.Delay(45);continue;}
                if(state!="0"){
                    var warning=state=="2"
                        ? TextFor("В открытой форме есть изменения. Выйти без сохранения?","You have unsaved edits. Quit without saving?")
                        : TextFor("Не удалось подтвердить сохранение. Выйти с риском потери изменений?","Could not confirm the save. Quit and risk losing changes?");
                    if(!ConfirmExit(warning))return;
                }
                break;
            }
        } catch(Exception) {
            if(!ConfirmExit(TextFor("Приложение не отвечает. Всё равно закрыть?","FilmJournal is not responding. Close anyway?")))return;
        } finally {
            checkingClose=false;
            view.IsEnabled=true;
        }
        exiting=true;
        Close();
    }
    bool ConfirmExit(string message)=>MessageBox.Show(this,message,"FilmJournal",
        MessageBoxButton.YesNo, MessageBoxImage.Warning,MessageBoxResult.No)==MessageBoxResult.Yes;

    void BuildFrame()
    {
        WindowChrome.SetWindowChrome(this,new WindowChrome {
            CaptionHeight=32,ResizeBorderThickness=new Thickness(5),GlassFrameThickness=new Thickness(0),
            CornerRadius=new CornerRadius(0),UseAeroCaptionButtons=false
        });
        static SolidColorBrush Paint(string hex)=>new((Color)ColorConverter.ConvertFromString(hex));
        var root=new Grid{Background=Paint("#0D1714"),UseLayoutRounding=true};
        root.RowDefinitions.Add(new RowDefinition{Height=new GridLength(37)});
        root.RowDefinitions.Add(new RowDefinition());
        var caption=new DockPanel{LastChildFill=false,Background=Paint("#101D19")};
        caption.Children.Add(new Image{Source=new BitmapImage(new Uri(Path.Combine(Web,"cine.ico"))),Width=18,Height=18,Margin=new Thickness(14,0,9,0)});
        caption.Children.Add(new TextBlock{Text="FilmJournal",Foreground=Paint("#E4F6ED"),VerticalAlignment=VerticalAlignment.Center,FontSize=13,FontWeight=FontWeights.SemiBold});
        var demoBadge=new TextBlock{Text=Program.TextFor("ДЕМО","DEMO"),Foreground=Paint("#62DDA4"),FontSize=10,Margin=new Thickness(10,1,0,0),VerticalAlignment=VerticalAlignment.Center};
        if(Demo)caption.Children.Add(demoBadge);
        Button ControlButton(string glyph,string label,Action action,bool close=false)
        {
            var template=new FrameworkElementFactory(typeof(Border));
            template.SetValue(Border.BackgroundProperty,new TemplateBindingExtension(BackgroundProperty));
            template.SetValue(Border.CornerRadiusProperty,new CornerRadius(5));
            var content=new FrameworkElementFactory(typeof(ContentPresenter));
            content.SetValue(HorizontalAlignmentProperty,HorizontalAlignment.Center);
            content.SetValue(VerticalAlignmentProperty,VerticalAlignment.Center);
            template.AppendChild(content);
            var b=new Button{Content=glyph,ToolTip=label,Width=44,Height=29,Margin=new Thickness(1,0,2,0),
                Template=new ControlTemplate(typeof(Button)){VisualTree=template},FontFamily=new FontFamily("Segoe MDL2 Assets"),
                FontSize=11,Foreground=Paint("#CFE2D9"),Background=Brushes.Transparent};
            System.Windows.Automation.AutomationProperties.SetName(b,label);
            b.Click+=(_,_)=>action();
            b.MouseEnter+=(_,_)=>b.Background=Paint(close?"#BC3748":"#244438");
            b.MouseLeave+=(_,_)=>b.Background=Brushes.Transparent;
            WindowChrome.SetIsHitTestVisibleInChrome(b,true);
            DockPanel.SetDock(b,Dock.Right);
            caption.Children.Add(b);
            return b;
        }
        var closeButton=ControlButton("\uE8BB",Program.TextFor("Закрыть","Close"),Close,true);
        var expand=ControlButton("\uE922",Program.TextFor("Развернуть","Maximize"),()=>WindowState=WindowState==WindowState.Maximized?WindowState.Normal:WindowState.Maximized);
        var minimizeButton=ControlButton("\uE921",Program.TextFor("Свернуть","Minimize"),()=>WindowState=WindowState.Minimized);
        void Adjust(){
            bool large=WindowState==WindowState.Maximized;
            root.Margin=large?new Thickness(SystemParameters.WindowResizeBorderThickness.Left+4):new Thickness(1);
            expand.Content=large?"\uE923":"\uE922";
            expand.ToolTip=large?Program.TextFor("Восстановить","Restore"):Program.TextFor("Развернуть","Maximize");
            System.Windows.Automation.AutomationProperties.SetName(expand,(string)expand.ToolTip);
        }
        refreshLabels=()=>{
            Title="FilmJournal"+(Demo?TextFor("   •   Демо","   •   Demo"):"");
            demoBadge.Text=TextFor("ДЕМО","DEMO");
            closeButton.ToolTip=TextFor("Закрыть","Close");
            minimizeButton.ToolTip=TextFor("Свернуть","Minimize");
            System.Windows.Automation.AutomationProperties.SetName(closeButton,(string)closeButton.ToolTip);
            System.Windows.Automation.AutomationProperties.SetName(minimizeButton,(string)minimizeButton.ToolTip);
            Adjust();
        };
        StateChanged+=(_,_)=>Adjust();
        Adjust();
        root.Children.Add(caption);
        Grid.SetRow(view,1);
        root.Children.Add(view);
        Content=root;
        if(Check)caption.Loaded+=(_,_)=>{
            var bitmap=new RenderTargetBitmap((int)caption.ActualWidth,37,96,96,PixelFormats.Pbgra32);
            bitmap.Render(caption);
            var encoder=new PngBitmapEncoder();
            encoder.Frames.Add(BitmapFrame.Create(bitmap));
            using var stream=File.Create(Path.Combine(TestDir!,"caption.png"));
            encoder.Save(stream);
        };
    }

    static void Fail(Exception e) {
        if(Check) File.WriteAllText(Path.Combine(TestDir!,"error.txt"),e.ToString());
        else MessageBox.Show(Program.TextFor("Не удалось открыть FilmJournal. Проверьте установку Microsoft Edge WebView2 и доступ к папке приложения.\n\n","Could not open FilmJournal. Check Microsoft Edge WebView2 and access to the application folder.\n\n")+e.Message, "FilmJournal");
    }
    async Task Start()
    {
        if(File.Exists(KeyFile)){
            try{apiKey=Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(KeyFile),null,DataProtectionScope.CurrentUser));}
            catch(CryptographicException){apiKey=null;}
        }
        db.Open();
        using var cmd=db.CreateCommand();
        cmd.CommandText="CREATE TABLE IF NOT EXISTS journal (id INTEGER PRIMARY KEY, payload TEXT NOT NULL, saved TEXT NOT NULL)";
        cmd.ExecuteNonQuery();
        var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Root,"WebView"));
        await view.EnsureCoreWebView2Async(env);
        var core=view.CoreWebView2;
        core.SetVirtualHostNameToFolderMapping("cine.local",Web,CoreWebView2HostResourceAccessKind.Deny);
        core.SetVirtualHostNameToFolderMapping("covers.local",Covers,CoreWebView2HostResourceAccessKind.Allow);
        core.Settings.AreDevToolsEnabled=false;
        core.Settings.AreDefaultContextMenusEnabled=false;
        core.Settings.IsStatusBarEnabled=false;
        core.Settings.AreBrowserAcceleratorKeysEnabled=false;
        core.Settings.IsZoomControlEnabled=false;
        core.NavigationStarting+=(_,e)=>e.Cancel=e.Uri!="https://cine.local/index.html";
        core.NewWindowRequested+=(_,e)=>e.Handled=true;
        core.WebMessageReceived+=Receive;
        core.Navigate("https://cine.local/index.html");
        if(Check) {
            await Task.Delay(TimeSpan.FromSeconds(60));
            if(IsLoaded){ Fail(new TimeoutException("UI check")); Application.Current.Shutdown(2); }
        }
    }

    object? Read() {
        using var cmd=db.CreateCommand();
        cmd.CommandText="SELECT payload FROM journal ORDER BY id DESC LIMIT 1";
        return cmd.ExecuteScalar();
    }

    void Commit(string payload) {
        using var cmd=db.CreateCommand();
        cmd.CommandText=@"INSERT INTO journal(payload,saved) VALUES ($data,datetime('now'));
            DELETE FROM journal WHERE id <= (SELECT max(id) - 3 FROM journal);";
        cmd.Parameters.AddWithValue("$data",payload);
        using var tx=db.BeginTransaction();
        cmd.Transaction=tx;
        cmd.ExecuteNonQuery();
        tx.Commit();
    }


    static string StoreCover(string data)
    {
        int end=data.IndexOf(',');
        if(end<0||end>30)throw new FormatException(Program.TextFor("Некорректная обложка","Invalid cover"));
        string ext=data[..end] switch {
            "data:image/jpeg;base64"=>"jpg",
            "data:image/png;base64"=>"png",
            "data:image/webp;base64"=>"webp",
            _=>throw new FormatException(Program.TextFor("Формат обложки не поддерживается","Unsupported cover format"))
        };
        var bytes=Convert.FromBase64String(data[(end+1)..]);
        if(bytes.Length>8_000_000)throw new FormatException(Program.TextFor("Обложка больше 8 МБ","Cover exceeds 8 MB"));
        var key=Convert.ToHexString(SHA256.HashData(bytes))+"."+ext;
        var file=Path.Combine(Covers,key);
        if(!File.Exists(file)) File.WriteAllBytes(file,bytes);
        return "https://covers.local/"+key;
    }

    static string ExportCover(string url)
    {
        if(!Regex.IsMatch(url,@"^https://covers\.local/[0-9A-F]{64}\.(jpg|png|webp)$"))throw new FormatException();
        var key=Path.GetFileName(url);
        var ext=Path.GetExtension(key)[1..].Replace("jpg","jpeg");
        return "data:image/"+ext+";base64,"+Convert.ToBase64String(File.ReadAllBytes(Path.Combine(Covers,key)));
    }

    async void Receive(object? sender,CoreWebView2WebMessageReceivedEventArgs e)
    {
        if(e.Source!="https://cine.local/index.html") return;
        var msg=JsonSerializer.Deserialize<JsonElement>(e.WebMessageAsJson);
        int id=msg.GetProperty("id").GetInt32();
        string op=msg.GetProperty("op").GetString()!;
        string arg=msg.GetProperty("arg").GetString()??"";
        object? answer=null;
        string? error=null;
        try {
            switch(op) {
                case "language": English=arg=="en"; refreshLabels?.Invoke(); break;
                case "open": answer=new { demo=Demo, check=Check, connected=apiKey!=null, state=Read() }; break;
                case "commit": Commit(arg); break;
                case "keySite" when !Check:
                    System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(arg=="signup"?"https://www.themoviedb.org/signup":"https://www.themoviedb.org/settings/api"){UseShellExecute=true});
                    break;
                case "connect" when !Check:
                    var key=Regex.Replace(arg.Trim(),@"^Bearer\s+","",RegexOptions.IgnoreCase);
                    if(!Regex.IsMatch(key,@"^[A-Za-z0-9._-]{20,3000}$"))throw new Exception(Program.TextFor("Скопируй API Read Access Token целиком, без кавычек.","Copy the entire API Read Access Token without quotation marks."));
                    var result=await Sources.Tmdb("movie/11?language=ru-RU",key);
                    using(var sample=JsonDocument.Parse(result))
                        if(!sample.RootElement.TryGetProperty("id",out var movieId)||movieId.ToString()!="11")
                            throw new Exception(Program.TextFor("TMDB не вернул карточку фильма. Токен не сохранён.","TMDB did not return a movie. The token was not saved."));
                    File.WriteAllBytes(KeyFile+".tmp",ProtectedData.Protect(Encoding.UTF8.GetBytes(key),null,DataProtectionScope.CurrentUser));
                    File.Move(KeyFile+".tmp",KeyFile,true);
                    apiKey=key;
                    break;
                case "disconnect" when !Check: File.Delete(KeyFile); apiKey=null; break;
                case "tmdb" when !Check: answer=await Sources.Tmdb(arg,apiKey??throw new Exception(Program.TextFor("Подключи TMDB","Connect TMDB")));break;
                case "get": answer=await Sources.Read(arg); break;
                case "image": answer=await Sources.Image(arg); break;
                case "storeCover": answer=StoreCover(arg);break;
                case "exportCover": answer=ExportCover(arg);break;
                case "reopen" when Check: db.Close();db.Open();answer=Read();break;
                case "backup":case "html":case "png":
                    var ext=op=="backup"?"json":op;
                    var save=new SaveFileDialog { Filter=$"FilmJournal (*.{ext})|*.{ext}", FileName=$"FilmJournal-{DateTime.Today:yyyy-MM-dd}.{ext}" };
                    if(save.ShowDialog(this)==true) {
                        if(op=="png") File.WriteAllBytes(save.FileName,Convert.FromBase64String(arg));
                        else File.WriteAllText(save.FileName,arg,new UTF8Encoding(op=="csv"));
                        answer=true;
                    }
                    break;
                case "load":
                    var open=new OpenFileDialog{Filter=arg=="csv"?"CSV|*.csv":"FilmJournal|*.json"};
                    if(open.ShowDialog(this)==true) {
                        if(new FileInfo(open.FileName).Length>150_000_000) throw new Exception(Program.TextFor("Файл больше 150 МБ","File exceeds 150 MB"));
                        answer=File.ReadAllText(open.FileName);
                    }
                    break;
                case "snap" when Check:
                    await using(var stream=File.Create(Path.Combine(TestDir!,Path.GetFileName(arg)+".png")))
                        await view.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,stream);
                    break;
                case "check" when Check:
                    File.WriteAllText(Path.Combine(TestDir!,"result.txt"),arg);
                    Application.Current.Shutdown(arg.StartsWith("OK")?0:3);return;
            }
        }
        catch(Exception ex){ error=ex.Message; }
        if(IsLoaded) view.CoreWebView2.PostWebMessageAsJson(JsonSerializer.Serialize(new {id,answer,error}));
    }
}
